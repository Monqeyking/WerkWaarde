/**
 * "Hoeveel pensioenpremie betaal je bij jouw cao?": every figure is computed from the
 * pension data in lib/caos.ts and the regular calculator, so the article agrees with the
 * cao pages and changes with them when a fund publishes new premiums.
 */
import type { Article } from "./articles.ts";
import { euro } from "./amounts.ts";
import { CAOS, type Cao } from "./caos.ts";
import { employerPensionAnnual } from "./cao-context.ts";
import { CAO_HIGHLIGHT_SALARY, caoPath, caoState, pct } from "./cao-pages.ts";
import { updateJobSection } from "./job-model.ts";
import { grossToNet } from "./spokes.ts";
import { DEFAULT_TAX_YEAR } from "./tax-years.ts";

export const PENSION_ARTICLE_SLUG = "pensioenpremie-per-cao";

export type CaoPensionRow = {
  cao: Cao;
  fund: string;
  /** Employee premium per month, gross: the yearly premium (holiday pay included where the fund counts it) / 12. */
  ownMonthly: number;
  /** What that premium costs net per month, holiday pay and year-end payment included. */
  netCostMonthly: number;
  employerAnnual: number;
};

/** One row per cao with a pension scheme, lowest own premium first. */
export function caoPensionRows(gross = CAO_HIGHLIGHT_SALARY, year = DEFAULT_TAX_YEAR): CaoPensionRow[] {
  return CAOS.filter((cao) => cao.pension).map((cao) => {
    const state = caoState(cao, gross, year);
    const withPension = grossToNet(state, "current");
    const without = grossToNet(updateJobSection(state, "current", "salary", { pensionMode: "monthly", pensionEmployeeMonthly: 0 }), "current");
    return {
      cao,
      fund: cao.pension!.fund,
      ownMonthly: withPension.pensionMonthly,
      netCostMonthly: (without.netAnnual - withPension.netAnnual) / 12,
      employerAnnual: employerPensionAnnual(cao, gross, year),
    };
  }).sort((a, b) => a.ownMonthly - b.ownMonthly || a.cao.name.localeCompare(b.cao.name, "nl"));
}

const shortName = (cao: Cao) => cao.name.replace(/^Cao /, "").replace(/\s*\(.*\)$/, "");
const link = (cao: Cao) => `[${shortName(cao)}](${caoPath(cao)})`;
const names = (rows: CaoPensionRow[]) => {
  const list = rows.map((row) => link(row.cao));
  return list.length > 1 ? `${list.slice(0, -1).join(", ")} en ${list.at(-1)}` : list[0];
};
const range = (values: number[]) => [Math.min(...values), Math.max(...values)] as const;

export function pensionArticle(year = DEFAULT_TAX_YEAR): Article {
  const gross = CAO_HIGHLIGHT_SALARY;
  const rows = caoPensionRows(gross, year);
  const low = rows[0];
  const raisedGross = gross + 500;
  const raised = caoPensionRows(raisedGross, year).find((row) => row.cao.id === low.cao.id)!;
  const high = rows.at(-1)!;
  const sameAsHigh = rows.filter((row) => Math.round(row.ownMonthly) === Math.round(high.ownMonthly));
  const byEmployer = [...rows].sort((a, b) => b.employerAnnual - a.employerAnnual);
  const employerHigh = byEmployer[0];
  const employerLow = byEmployer.at(-1)!;
  const checks = [...new Set(rows.map(({ cao }) => cao.checkedOn))].sort();
  const checked = new Intl.DateTimeFormat("nl-NL", { dateStyle: "long", timeZone: "UTC" });
  const checkDates = checks.map((iso) => checked.format(new Date(iso)));
  const pensions = rows.map((row) => row.cao.pension!);
  const [totalLow, totalHigh] = range(pensions.map((p) => p.totalRatePct));
  const [shareLow, shareHigh] = range(pensions.map((p) => p.employeeSharePct));
  const [franchiseLow, franchiseHigh] = range(pensions.map((p) => p.franchise));
  const capped = rows.filter((row) => row.cao.pension!.maxSalary);
  const lowestCap = [...capped].sort((a, b) => a.cao.pension!.maxSalary! - b.cao.pension!.maxSalary!)[0];
  const highShare = rows.filter((row) => row.cao.pension!.employeeSharePct === shareHigh);
  const lastYear = rows.filter((row) => row.cao.pension!.figuresYear);
  const netShare = (row: CaoPensionRow) => Math.round(row.netCostMonthly / row.ownMonthly * 100);
  const yearlyGap = Math.round((high.ownMonthly - low.ownMonthly) * 12);

  return {
    slug: PENSION_ARTICLE_SLUG,
    title: "Hoeveel pensioenpremie betaal je bij jouw cao?",
    seoTitle: `Pensioenpremie per cao in ${year}`,
    description: `Bij ${euro(gross)} bruto betaal je per cao ${euro(low.ownMonthly)} tot ${euro(high.ownMonthly)} pensioenpremie per maand. Zie per cao wat dat netto kost en wat je werkgever betaalt.`,
    published: "2026-12-10",
    updated: "2027-01-01",
    intro: `Bij ${euro(gross)} bruto per maand betaal je in ${year} ${euro(low.ownMonthly)} tot ${euro(high.ownMonthly)} per maand aan pensioenpremie, afhankelijk van je cao. Omdat de premie van je loon afgaat voordat er belasting wordt berekend, kost hij je netto ongeveer de helft. Je werkgever legt daarnaast ${euro(employerLow.employerAnnual)} tot ${euro(employerHigh.employerAnnual)} per jaar in.`,
    sections: [
      {
        heading: `Pensioenpremie bij ${euro(gross)} bruto, per cao`,
        paragraphs: [
          `De laagste eigen premie betaal je bij de cao ${link(low.cao)}: ${euro(low.ownMonthly)} per maand bij ${low.fund}. De hoogste, ${euro(high.ownMonthly)} per maand, betaal je bij ${sameAsHigh.length > 1 ? `de cao's ${names(sameAsHigh)}` : `de cao ${link(high.cao)}`}, bij ${high.fund}. Bij hetzelfde brutoloon scheelt dat ${euro(yearlyGap)} per jaar aan premie.`,
          `De tabel rekent met een voltijdbaan volgens elke cao, met het vakantiegeld en de eindejaarsuitkering van die cao. De premie per maand is het jaarbedrag gedeeld door twaalf. Klik op een cao voor de volledige berekening en de bronnen. ${checkDates.length === 1 ? `De premiegegevens zijn gecontroleerd op ${checkDates[0]}.` : `De controledatums van de regelingen liggen tussen ${checkDates[0]} en ${checkDates.at(-1)}.`}`,
        ],
        table: {
          caption: `Per maand en per jaar bij ${euro(gross)} bruto per maand, ${year}`,
          head: ["Cao", "Pensioenfonds", "Jouw premie per maand", "Kost je netto per maand", "Werkgever per jaar"],
          rows: rows.map((row) => [link(row.cao), row.fund, euro(row.ownMonthly), euro(row.netCostMonthly), euro(row.employerAnnual)]),
        },
      },
      {
        heading: "Waarom de premie je netto maar ongeveer de helft kost",
        paragraphs: [
          `Je pensioenpremie gaat van je brutoloon af voordat de loonheffing wordt berekend. Je betaalt dus geen belasting over het deel dat naar je pensioen gaat. Bij de cao ${link(high.cao)} betaal je gemiddeld ${euro(high.ownMonthly)} premie per maand, maar daalt je netto loon daardoor maar ${euro(high.netCostMonthly)} per maand: ${netShare(high)}% van de premie. Bij de cao ${link(low.cao)} is dat ${euro(low.netCostMonthly)} van ${euro(low.ownMonthly)}.`,
          `Wat gebeurt er bij een loonsverhoging? Bij de cao ${link(low.cao)} stijgt je eigen maandpremie van ${euro(low.ownMonthly)} naar ${euro(raised.ownMonthly)} als je van ${euro(gross)} naar ${euro(raisedGross)} bruto gaat. De nettokosten van de premie stijgen dan gemiddeld met ${euro(raised.netCostMonthly - low.netCostMonthly)} per maand. Voor beide salarissen vergelijken we het netto jaarloon met en zonder eigen premie en delen het verschil door twaalf.`,
          `Over je pensioenuitkering betaal je later wel belasting. Na je AOW-leeftijd is het tarief in de eerste schijf lager, omdat je dan geen AOW-premie meer betaalt.`,
        ],
      },
      {
        heading: "Waar de verschillen vandaan komen",
        paragraphs: [
          `Drie dingen bepalen hoeveel je betaalt. Het eerste is de totale premie: ${pct(totalLow)} tot ${pct(totalHigh)} van de pensioengrondslag bij de fondsen hier. Het tweede is de verdeling tussen werkgever en werknemer. Je betaalt ${pct(shareLow)} tot ${pct(shareHigh)} van de totale premie zelf. Bij de cao's ${names(highShare)} is dat de helft.`,
          `Het derde is de franchise: het deel van je salaris waarover je geen pensioen opbouwt, omdat je daarvoor later AOW krijgt. Die ligt tussen ${euro(franchiseLow)} en ${euro(franchiseHigh)} per jaar. Hoe lager de franchise, hoe groter het deel van je salaris waarover je premie betaalt.`,
          lowestCap ? `Verdien je veel, let dan ook op het maximum. ${capped.length} van de ${rows.length} regelingen bouwen pensioen op tot een salarisgrens. Bij de cao ${link(lowestCap.cao)} ligt die het laagst, op ${euro(lowestCap.cao.pension!.maxSalary!)} per jaar. Boven die grens betaal je geen premie, maar bouw je ook geen pensioen op.` : "",
        ].filter(Boolean),
      },
      {
        heading: "Tel ook mee wat je werkgever betaalt",
        paragraphs: [
          `Je eigen premie zegt weinig over wat er in totaal voor je pensioen wordt ingelegd. Bij de cao ${link(low.cao)} betaal je zelf het minst, terwijl je werkgever ${euro(low.employerAnnual)} per jaar inlegt. Bij de cao ${link(high.cao)}, met de hoogste eigen premie, legt je werkgever ${euro(high.employerAnnual)} per jaar in.`,
          `Het meest legt de werkgever in bij de cao ${link(employerHigh.cao)}: ${euro(employerHigh.employerAnnual)} per jaar. Het minst bij de cao ${link(employerLow.cao)}: ${euro(employerLow.employerAnnual)}. Dat verschil zie je niet op je loonstrook, maar het is wel deel van je beloning.`,
          `Vergelijk je twee banen, tel de werkgeverspremie dan mee. Op [banen vergelijken](/totaal) zie je die in de totale beloning per jaar, naast je netto loon. Hoeveel pensioen en andere voorwaarden waard zijn, lees je in [wat zijn je pensioen en andere arbeidsvoorwaarden waard?](/vragen/waarde-pensioen-en-arbeidsvoorwaarden)`,
        ],
      },
      {
        heading: `Premies voor ${year + 1}`,
        paragraphs: [
          `Pensioenfondsen stellen hun premie voor het nieuwe jaar meestal in december vast. ${lastYear.length ? `De bedragen hier gelden voor ${year}, behalve bij de cao's ${names(lastYear)}. Die pensioenfondsen hadden hun premies voor ${year} bij onze laatste controle nog niet gepubliceerd, dus daar rekenen we met ${lastYear[0].cao.pension!.figuresYear}.` : `De bedragen hier gelden voor ${year}.`} Zodra de fondsen hun premies voor ${year + 1} publiceren, werken we de cao-pagina's en dit overzicht bij.`,
        ],
      },
    ],
    calculator: { href: "/bruto-netto", label: "Bereken je netto loon met je cao" },
    related: ["waarde-pensioen-en-arbeidsvoorwaarden", "bruto-naar-netto", "banen-eerlijk-vergelijken"],
  };
}
