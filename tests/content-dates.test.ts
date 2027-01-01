import assert from "node:assert/strict";
import test from "node:test";
import { amsterdamDate, applyLastmods, dutchDate, setPageDate, sitemapLastmods, updateContentDates } from "../lib/content-dates.ts";
import { contentHash } from "../lib/indexnow.ts";

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
<loc>https://x.nl/</loc>
</url>
<url>
<loc>https://x.nl/vragen/a</loc>
<lastmod>2026-11-16</lastmod>
</url>
</urlset>`;

test("dates move only when the text changes; new pages take the data date first", () => {
  const first = updateContentDates({}, { "https://x.nl/": "h1", "https://x.nl/vragen/a": "h2" }, "2026-11-20", sitemapLastmods(SITEMAP));
  assert.deepEqual(first, {
    "https://x.nl/": { hash: "h1", changed: "2026-11-20" },
    "https://x.nl/vragen/a": { hash: "h2", changed: "2026-11-16" },
  });
  const same = updateContentDates(first, { "https://x.nl/": "h1", "https://x.nl/vragen/a": "h2" }, "2026-12-01");
  assert.deepEqual(same, first, "a rebuild without changes keeps every date");
  const edited = updateContentDates(first, { "https://x.nl/": "h1", "https://x.nl/vragen/a": "h3" }, "2026-12-01");
  assert.equal(edited["https://x.nl/vragen/a"].changed, "2026-12-01");
  assert.equal(edited["https://x.nl/"].changed, "2026-11-20");
  assert.deepEqual(Object.keys(updateContentDates(first, { "https://x.nl/": "h1" }, "2026-12-01")), ["https://x.nl/"], "removed pages are dropped");
});

test("the sitemap gets exactly one lastmod per URL", () => {
  const xml = applyLastmods(SITEMAP, {
    "https://x.nl/": { hash: "h1", changed: "2026-11-20" },
    "https://x.nl/vragen/a": { hash: "h2", changed: "2026-12-01" },
  });
  assert.equal((xml.match(/<lastmod>/g) ?? []).length, 2);
  assert.deepEqual(sitemapLastmods(xml), { "https://x.nl/": "2026-11-20", "https://x.nl/vragen/a": "2026-12-01" });
  assert.match(xml, /<loc>https:\/\/x\.nl\/<\/loc>\n<lastmod>2026-11-20<\/lastmod>/);
});

test("header and footer changes do not count as a change of the page", () => {
  const page = (footer: string, text: string) =>
    `<main><nav class="topbar"><a href="/">Start</a></nav><h1>${text}</h1><footer><nav><a href="/x">${footer}</a></nav></footer></main>`;
  assert.equal(contentHash(page("Over", "€ 2.906")), contentHash(page("Over ons en meer", "€ 2.906")));
  assert.notEqual(contentHash(page("Over", "€ 2.906")), contentHash(page("Over", "€ 2.910")));
});

test("dates are in Dutch time", () => {
  assert.equal(amsterdamDate(new Date("2026-11-20T23:30:00Z")), "2026-11-21");
  assert.equal(amsterdamDate(new Date("2026-07-01T21:59:00Z")), "2026-07-01");
});

test("a page's shown date is set in its HTML, its RSC payload and its JSON-LD", () => {
  const html = '<p>Bijgewerkt op <time data-lastmod="1" dateTime="2026-12-10">10 december 2026</time></p><script type="application/ld+json">{"dateModified":"2026-12-10"}</script>';
  assert.equal(setPageDate(html, "2027-01-02"),
    '<p>Bijgewerkt op <time data-lastmod="1" dateTime="2027-01-02">2 januari 2027</time></p><script type="application/ld+json">{"dateModified":"2027-01-02"}</script>');
  const rsc = '["$","time",null,{"data-lastmod":"1","dateTime":"2026-12-10","children":"10 december 2026"}],"{\\"dateModified\\":\\"2026-12-10\\"}"';
  assert.equal(setPageDate(rsc, "2027-01-02"),
    '["$","time",null,{"data-lastmod":"1","dateTime":"2027-01-02","children":"2 januari 2027"}],"{\\"dateModified\\":\\"2027-01-02\\"}"');
  // The page's HTML carries the payload inside a JavaScript string: React would put an old date back.
  const inlined = JSON.stringify(rsc);
  assert.equal(setPageDate(inlined, "2027-01-02"), JSON.stringify(setPageDate(rsc, "2027-01-02")));
  assert.ok(!setPageDate(inlined, "2027-01-02").includes("2026"));
  assert.equal(dutchDate("2026-12-17"), "17 december 2026");
});

test("showing the date does not change the page's content hash", () => {
  const page = (date: string) => `<main><h1>€ 3.500</h1><p>Door Nettoplaatje · Bijgewerkt op <time data-lastmod="1" dateTime="${date}">${dutchDate(date)}</time></p></main>`;
  assert.equal(contentHash(page("2026-12-10")), contentHash(page("2027-01-02")));
  assert.notEqual(contentHash(page("2026-12-10")), contentHash(page("2026-12-10").replace("3.500", "4.000")));
});
