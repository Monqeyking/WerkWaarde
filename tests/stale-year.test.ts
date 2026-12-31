import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { DEFAULT_TAX_YEAR } from "../lib/tax-years.ts";

/**
 * Pages name the calculation year in plain text next to literal figures. When DEFAULT_TAX_YEAR moves
 * on, this test lists the lines that still talk about the year before. Add a line to DELIBERATE only
 * when it really means last year, such as a comparison or a check date.
 */
const DELIBERATE = [
  "Een elektrische auto uit 2026 houdt 60 maanden lang 18%",
  "€0,25 per kilometer, net als in 2026",
  "gecontroleerd op 23 december 2026",
  "stcrt-2026-41699", // Staatscourant issue with the 2027 standard premium
  "state.personal.taxYear = 2026;", // frozen defaults of version 1 share links
];
/** Legal dates and the site's own history keep their year. */
const SKIP = /^app\/(privacy|disclaimer|cookies|over)\//;

const files = [
  ...readdirSync("app", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx")).map((file) => `app/${file}`),
  "lib/calculators.ts", "lib/job-model.ts", "lib/amount-context.ts",
].filter((file) => !SKIP.test(file));

test("no page still presents last year's figures as current", () => {
  assert.ok(files.length > 20, "the scan finds the pages");
  const stale = files.flatMap((file) => readFileSync(file, "utf8").split("\n").flatMap((line, index) => {
    if (/^\s*(\/\/|\/?\*)/.test(line)) return [];
    const text = DELIBERATE.reduce((rest, phrase) => rest.replaceAll(phrase, ""), line);
    return text.includes(String(DEFAULT_TAX_YEAR - 1)) ? [`${file}:${index + 1}`] : [];
  }));
  assert.deepEqual(stale, []);
});
