import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME_EXAMPLE_JOBS, homeExample } from "../lib/home-example.ts";
import { decodeState, readSharedParam } from "../lib/job-model.ts";
import { compareJobs } from "../lib/job-total.ts";
import { taxYear } from "../lib/tax-years.ts";

const example = homeExample();

test("the link to /totaal opens exactly the example's inputs", () => {
  assert.match(example.href, /^\/totaal#p=/);
  const decoded = decodeState(readSharedParam(new URL(example.href, "https://nettoplaatje.nl"))!);
  assert.deepEqual(decoded, example.state);
  assert.deepEqual(compareJobs(decoded!), example.comparison);
});

test("the example uses its stated inputs and only commuting kilometres", () => {
  const { state } = example;
  assert.equal(state.jobs.current.salary.grossMonthly, HOME_EXAMPLE_JOBS.current.grossMonthly);
  assert.equal(state.jobs.next.commute.oneWayKm, HOME_EXAMPLE_JOBS.next.oneWayKm);
  assert.equal(state.personal.car.privateKmPerYear, 0);
  assert.equal(example.kmRate, taxYear(state.personal.taxYear).taxFreeKmRate);
  assert.equal(example.comparison.unfilled.length, 0);
});

test("the offer pays more net per month but less per hour once travel counts", () => {
  const { comparison } = example;
  assert.ok(comparison.next.income.netPayMonthly > comparison.current.income.netPayMonthly);
  assert.ok(comparison.netDifferenceMonthly > 0);
  assert.ok(comparison.travelHoursDifferenceMonthly > 0);
  assert.ok(comparison.netPerHourDifference < 0, "the page text says the hourly figure drops");
  assert.ok(example.carCostPerKm > example.kmRate, "the page text says the allowance does not cover the car");
});
