import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { calculatePensionBreakdown } from "../lib/calculator.ts";
import { CAOS, caoClearPatch, caoFilledText, caoSalaryPatch, checkedOnText, factsCheckedText, findCao, oldPensionFiguresText } from "../lib/caos.ts";
import { DEFAULT_TAX_YEAR } from "../lib/tax-years.ts";
import { createDefaultState, sanitizeState, toCalculatorInputs } from "../lib/job-model.ts";

describe("cao data", () => {
  test("ids are unique", () => {
    assert.equal(new Set(CAOS.map((cao) => cao.id)).size, CAOS.length);
  });

  test("every value is in a sensible range and has a source", () => {
    for (const cao of CAOS) {
      assert.ok(cao.fullTimeHours === null || (cao.fullTimeHours >= 30 && cao.fullTimeHours <= 40), `${cao.id}: hours`);
      assert.ok(cao.holidayAllowancePct === null || (cao.holidayAllowancePct >= 8 && cao.holidayAllowancePct <= 20), `${cao.id}: holiday allowance`);
      assert.ok(cao.yearEndBonusPct === null || (cao.yearEndBonusPct >= 0 && cao.yearEndBonusPct <= 15), `${cao.id}: year-end bonus`);
      assert.match(cao.sourceUrl, /^https:\/\//, `${cao.id}: source`);
      assert.match(cao.checkedOn, /^\d{4}-\d{2}-\d{2}$/, `${cao.id}: checked on`);
      if (cao.pension) {
        assert.ok(cao.pension.totalRatePct > 0 && cao.pension.totalRatePct <= 40, `${cao.id}: pension rate`);
        assert.ok(cao.pension.employeeSharePct >= 0 && cao.pension.employeeSharePct <= 100, `${cao.id}: employee share`);
        assert.ok(cao.pension.franchise >= 0 && cao.pension.franchise <= 25_000, `${cao.id}: franchise`);
        assert.match(cao.pension.sourceUrl, /^https:\/\//, `${cao.id}: pension source`);
      }
    }
  });

  test("every cao fact is a sentence from the cao text or its pension fund, with a date", () => {
    const withFacts = CAOS.filter((cao) => cao.facts?.length);
    assert.ok(withFacts.some((cao) => cao.id === "rijk") && withFacts.some((cao) => cao.id === "gemeenten"));
    for (const cao of withFacts) {
      // Same domain as the cao text or the pension fund. Agreements published by the government (open.overheid.nl) are fine too.
      const domain = (url: string) => new URL(url).host.split(".").slice(-2).join(".");
      const domains = ["overheid.nl", ...[cao.sourceUrl, cao.pension?.sourceUrl].filter((url): url is string => !!url).map(domain)];
      for (const fact of cao.facts ?? []) {
        assert.ok(domains.includes(domain(fact.sourceUrl)), `${cao.id}: fact source on the cao's or pension fund's site`);
        assert.match(fact.checkedOn, /^\d{4}-\d{2}-\d{2}$/, `${cao.id}: fact checked on`);
        assert.match(fact.text, /^[A-Z].*\.$/, `${cao.id}: fact is a sentence`);
      }
    }
    assert.equal(factsCheckedText(findCao("rijk")!), "7 december 2026");
    assert.equal(factsCheckedText({ ...findCao("rijk")!, facts: undefined }), "");
  });
});

describe("applying a cao", () => {
  const withPension = CAOS.find((cao) => cao.pension && cao.holidayAllowancePct !== null && cao.yearEndBonusPct !== null);

  test("prefills holiday allowance, 13th month and the pension scheme, not the salary", { skip: !withPension }, () => {
    const patch = caoSalaryPatch(withPension!);
    assert.equal(patch.caoId, withPension!.id);
    assert.equal(patch.holidayAllowancePct, withPension!.holidayAllowancePct);
    assert.equal(patch.yearEndBonusPct, withPension!.yearEndBonusPct);
    assert.equal(patch.pensionMode, "scheme");
    assert.equal(patch.pensionTotalRatePct, withPension!.pension!.totalRatePct);
    assert.equal(patch.grossMonthly, undefined);
    assert.equal(patch.hoursPerWeek, undefined);
    assert.equal(patch.fullTimeHours, withPension!.fullTimeHours ?? 0);
  });

  test("a stored cao id survives sanitizing, an unknown one is dropped", () => {
    const state = createDefaultState();
    state.jobs.current.salary.caoId = "bestaat-niet";
    assert.equal(sanitizeState(state).jobs.current.salary.caoId, "");
    if (CAOS[0]) {
      state.jobs.current.salary.caoId = CAOS[0].id;
      assert.equal(sanitizeState(state).jobs.current.salary.caoId, CAOS[0].id);
    }
  });

  test("a cao that leaves holiday allowance to the employer does not overwrite it", () => {
    const abu = findCao("uitzendkrachten-abu")!;
    const patch = caoSalaryPatch(abu);
    assert.equal("holidayAllowancePct" in patch, false);
    assert.equal("yearEndBonusPct" in patch, false);
    assert.equal(patch.pensionMode, "scheme");
    assert.equal(caoFilledText(abu), "Pensioen");
    assert.equal(caoFilledText(findCao("rijk")!), "Vakantiegeld, 13e maand en pensioen");
  });

  test("Cao Rijk at € 4.000: employee pays 30% of 26.5% (ABP 2027) over salary plus holiday allowance minus the franchise", () => {
    const state = createDefaultState();
    state.jobs.current.salary = { ...state.jobs.current.salary, grossMonthly: 4000, ...caoSalaryPatch(findCao("rijk")!) };
    const pension = calculatePensionBreakdown(toCalculatorInputs(state, "current"));
    const expected = (4000 * 12 * 1.08 - 19_900) * 0.265 * 0.3 / 12;
    assert.ok(Math.abs(pension.employeeMonthly - expected) < 0.01, `${pension.employeeMonthly} vs ${expected}`);
    assert.ok(Math.abs(expected - 211.60) < 0.01);
  });

  test("the fund's salary cap limits the pension base (Horeca: € 54.258)", () => {
    const state = createDefaultState();
    state.jobs.current.salary = { ...state.jobs.current.salary, grossMonthly: 5000, ...caoSalaryPatch(findCao("horeca")!) };
    const pension = calculatePensionBreakdown(toCalculatorInputs(state, "current"));
    assert.equal(pension.pensionableAnnual, 54_258);
    const expected = (54_258 - 15_883) * 0.168 * 0.5 / 12;
    assert.ok(Math.abs(pension.employeeMonthly - expected) < 0.01, `${pension.employeeMonthly} vs ${expected}`);
    // Without a cao the fiscal maximum applies, so the same salary is fully pensionable.
    state.jobs.current.salary.pensionMaxSalary = 0;
    assert.equal(calculatePensionBreakdown(toCalculatorInputs(state, "current")).pensionableAnnual, 5000 * 12 * 1.08);
  });

  test("clearing the cao takes its terms out of the result again", () => {
    const fresh = createDefaultState();
    const rijk = findCao("rijk")!;
    const salary = { ...fresh.jobs.current.salary, grossMonthly: 3200 };
    const cleared = { ...salary, ...caoSalaryPatch(rijk), ...caoClearPatch(rijk) };
    assert.equal(cleared.caoId, "");
    assert.equal(cleared.holidayAllowancePct, 8);
    assert.equal(cleared.yearEndBonusPct, 0);
    assert.equal(cleared.pensionMode, "monthly");
    assert.equal(cleared.pensionEmployeeMonthly, salary.pensionEmployeeMonthly);
    assert.equal(cleared.fullTimeHours, 0);
    // A cao that leaves holiday pay open does not touch it when cleared.
    assert.equal("holidayAllowancePct" in caoClearPatch(findCao("uitzendkrachten-abu")), false);
    assert.deepEqual(caoClearPatch(undefined), { caoId: "", fullTimeHours: 0 });
  });

  test("picking a cao without a cap clears a cap from an earlier pick", () => {
    assert.equal(caoSalaryPatch(findCao("horeca")!).pensionMaxSalary, 54_258);
    assert.equal(caoSalaryPatch(findCao("rijk")!).pensionMaxSalary, 0);
  });

  test("2027 pension figures from the funds' own pages", () => {
    const pension = (id: string) => findCao(id)!.pension!;
    for (const id of ["rijk", "gemeenten", "politie", "primair-onderwijs", "voortgezet-onderwijs", "mbo", "universiteiten"]) {
      assert.deepEqual([pension(id).totalRatePct, pension(id).employeeSharePct, pension(id).franchise], [26.5, 30, 19_900], id);
    }
    for (const id of ["ziekenhuizen", "ggz"]) assert.deepEqual([pension(id).totalRatePct, pension(id).franchise], [25.9, 17_932], id);
    assert.deepEqual([pension("metaal-en-techniek").franchise, pension("metaal-en-techniek").maxSalary], [19_892, 102_241]);
    assert.deepEqual([pension("metalektro").franchise, pension("metalektro").maxSalary], [19_892, 103_712]);
    assert.deepEqual([pension("retail-non-food").franchise, pension("retail-non-food").maxSalary], [19_367, 82_543]);
    assert.deepEqual([pension("beroepsgoederenvervoer").franchise, pension("beroepsgoederenvervoer").maxSalary], [19_832, 82_543]);
    assert.equal(pension("uitzendkrachten-abu").franchise, 17_934);
    assert.deepEqual([pension("supermarkten").franchise, pension("supermarkten").maxSalary], [20_269, 82_543]);
    assert.deepEqual([pension("horeca").franchise, pension("horeca").maxSalary], [15_883, 54_258]);
    assert.deepEqual([pension("schoonmaak").franchise, pension("schoonmaak").maxSalary], [8 * 1976, Math.round(41.61 * 1976)]);
    assert.deepEqual([pension("bouw-en-infra").totalRatePct, pension("bouw-en-infra").franchise, pension("bouw-en-infra").maxSalary], [25.93, 19_892, 84_218.89]);
  });

  test("funds without figures for the current year say so", () => {
    const old = CAOS.filter((cao) => cao.pension?.figuresYear);
    assert.deepEqual(old.map((cao) => cao.id).sort(), []);
    for (const cao of old) {
      assert.ok(cao.pension!.figuresYear! < DEFAULT_TAX_YEAR, `${cao.id}: remove figuresYear once the figures are current`);
      assert.match(oldPensionFiguresText(cao), /nog niet gepubliceerd/);
    }
    assert.equal(oldPensionFiguresText(findCao("ziekenhuizen")!), "");
  });

  test("findCao and the checked-on date", () => {
    assert.equal(findCao(""), undefined);
    assert.equal(checkedOnText(CAOS[0]), "23 december 2026");
    assert.equal(checkedOnText(findCao("ziekenhuizen")!), "22 december 2026");
  });
});
