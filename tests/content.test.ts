import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { articleSources } from "../lib/article-sources.ts";
import { EN_ARTICLES } from "../lib/en-articles.ts";
import { grossToNet } from "../lib/spokes.ts";
import { amountState, grossForRegularNet, getAmountPage } from "../lib/amounts.ts";
import { ARTICLES } from "../lib/articles.ts";
import { CALCULATORS } from "../lib/calculators.ts";
import { CAOS } from "../lib/caos.ts";

const pageExists = (path: string) => existsSync(`app${path === "/" ? "" : path}/page.tsx`);
const slugs = new Set(ARTICLES.map((article) => article.slug));

function validPath(path: string) {
  if (path.startsWith("/vragen/")) return slugs.has(path.slice("/vragen/".length));
  if (path.startsWith("/cao/")) return CAOS.some((cao) => cao.id === path.slice("/cao/".length));
  if (path.startsWith("/bruto-netto/")) return !!getAmountPage(path.slice("/bruto-netto/".length));
  return pageExists(path);
}

test("every calculator in the list has a page", () => {
  for (const tool of CALCULATORS) assert.ok(pageExists(tool.href), tool.href);
});

test("articles have unique slugs, valid related slugs and calculator links", () => {
  assert.equal(slugs.size, ARTICLES.length);
  for (const article of ARTICLES) {
    assert.match(article.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(validPath(article.calculator.href), `${article.slug}: ${article.calculator.href}`);
    for (const related of article.related) assert.ok(slugs.has(related) && related !== article.slug, `${article.slug}: related ${related}`);
    assert.ok(article.description.length <= 160, `${article.slug}: description too long`);
  }
});

test("inline links in articles point to existing pages", () => {
  for (const article of ARTICLES) {
    const texts = [article.intro, ...article.sections.flatMap((section) => [...section.paragraphs, ...(section.table?.rows.flat() ?? [])])];
    for (const text of texts) {
      for (const match of text.matchAll(/\[([^\]]+)\]\(([^)]*)\)/g)) assert.ok(validPath(match[2]), `${article.slug}: ${match[2]}`);
      assert.doesNotMatch(text.replace(/\[([^\]]+)\]\(([^)]*)\)/g, ""), /[[\]]/, `${article.slug}: stray brackets`);
    }
  }
});

test("article page titles fit in search results (60 chars with the site suffix)", () => {
  for (const article of ARTICLES) {
    const title = `${article.seoTitle ?? article.title} | Nettoplaatje`;
    assert.ok(title.length <= 60, `${article.slug}: "${title}" is ${title.length} chars`);
  }
});

test("every guide links to its sources", () => {
  for (const article of [...ARTICLES, ...EN_ARTICLES]) {
    const refs = articleSources[article.slug];
    assert.ok(refs?.length, article.slug);
    for (const ref of refs) assert.equal(new URL(ref.href).protocol, "https:");
  }
});

test("gross examples reach the requested regular net pay to the nearest whole euro above the threshold", () => {
  for (const target of [2500, 3000, 3500]) {
    const gross = grossForRegularNet(target);
    assert.ok(gross);
    assert.ok(grossToNet(amountState(gross), "current").regularNetMonthly >= target);
    assert.ok(grossToNet(amountState(gross - 1), "current").regularNetMonthly < target);
  }
  for (const target of [0, -1, NaN, Infinity, 30000]) assert.equal(grossForRegularNet(target), null);
});
