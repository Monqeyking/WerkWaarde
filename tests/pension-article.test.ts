import assert from "node:assert/strict";
import { test } from "node:test";
import { getArticle } from "../lib/articles.ts";
import { CAOS } from "../lib/caos.ts";
import { CAO_HIGHLIGHT_SALARY, caoExample } from "../lib/cao-pages.ts";
import { employerPensionAnnual } from "../lib/cao-context.ts";
import { PENSION_ARTICLE_SLUG, caoPensionRows } from "../lib/pension-article.ts";

const rows = caoPensionRows();
const article = getArticle(PENSION_ARTICLE_SLUG)!;

test("one row per cao with a pension scheme, lowest own premium first", () => {
  assert.equal(rows.length, CAOS.filter((cao) => cao.pension).length);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i].ownMonthly >= rows[i - 1].ownMonthly);
});

test("the figures are the ones on the cao pages", () => {
  for (const row of rows) {
    assert.equal(row.ownMonthly, caoExample(row.cao, CAO_HIGHLIGHT_SALARY).pensionMonthly, row.cao.id);
    assert.equal(row.employerAnnual, employerPensionAnnual(row.cao, CAO_HIGHLIGHT_SALARY), row.cao.id);
  }
});

test("the premium costs less net than gross, because it is deducted before tax", () => {
  for (const row of rows) {
    assert.ok(row.netCostMonthly > 0 && row.netCostMonthly < row.ownMonthly, row.cao.id);
  }
});

test("the article is listed, has a table with every cao and fits the meta limits", () => {
  assert.ok(article);
  const table = article.sections.find((section) => section.table)?.table;
  assert.equal(table?.rows.length, rows.length);
  assert.ok(table!.rows.every((row) => row.length === table!.head.length));
  assert.ok(article.description.length >= 120 && article.description.length <= 160, `${article.description.length} chars`);
  assert.ok(article.sections.length >= 3 && article.sections.length <= 5);
  assert.ok(article.sections.every((section) => section.paragraphs.every((text) => text.trim() && !text.includes("undefined") && !text.includes("NaN"))));
});
