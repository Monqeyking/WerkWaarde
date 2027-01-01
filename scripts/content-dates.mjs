/**
 * Postbuild: gives every URL in out/sitemap.xml a <lastmod> with the date its visible
 * text last changed. The dates and text hashes live in content-dates.json, which is
 * committed: commit it together with the change that moved a date.
 * See lib/content-dates.ts for the rules.
 *
 * Pages that show their date (<time data-lastmod="1">) were rendered with the date as
 * committed; this sets the final date in their HTML and in their RSC files.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { LASTMOD_MARK, amsterdamDate, applyLastmods, setPageDate, sitemapLastmods, updateContentDates } from "../lib/content-dates.ts";
import { contentHash, htmlFileFor, sitemapUrls } from "../lib/indexnow.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const SITEMAP = `${root}out/sitemap.xml`;
const DATES = `${root}content-dates.json`;

const xml = readFileSync(SITEMAP, "utf8");
const hashes = {};
for (const url of sitemapUrls(xml)) {
  const file = `${root}out/${htmlFileFor(url)}`;
  if (!existsSync(file)) throw new Error(`content-dates: no exported page for ${url} (${file})`);
  hashes[url] = contentHash(readFileSync(file, "utf8"));
}

const previous = existsSync(DATES) ? JSON.parse(readFileSync(DATES, "utf8")) : {};
const dates = updateContentDates(previous, hashes, amsterdamDate(), sitemapLastmods(xml));
const moved = Object.keys(dates).filter((url) => previous[url]?.changed !== dates[url].changed);

writeFileSync(DATES, `${JSON.stringify(dates, null, 2)}\n`);
writeFileSync(SITEMAP, applyLastmods(xml, dates));
/** A page's exported files: its HTML, its RSC payload and its own __next.* segment files. */
function pageFiles(url) {
  const html = `${root}out/${htmlFileFor(url)}`;
  const base = html.slice(0, -".html".length);
  const files = [html, `${base}.txt`];
  const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
  if (existsSync(base) && statSync(base).isDirectory()) {
    // Only this page's segment files, not the pages below it (out/cao/ holds every cao page).
    for (const name of readdirSync(base).filter((entry) => entry.startsWith("__next."))) {
      const path = join(base, name);
      files.push(...(statSync(path).isDirectory() ? walk(path) : [path]));
    }
  }
  return files.filter((file) => existsSync(file));
}

let dated = 0;
for (const url of Object.keys(dates)) {
  for (const file of pageFiles(url)) {
    const text = readFileSync(file, "utf8");
    if (!text.includes(LASTMOD_MARK) && !text.includes('"data-lastmod":"1"')) continue;
    const next = setPageDate(text, dates[url].changed);
    if (next !== text) writeFileSync(file, next);
    if (file.endsWith(".html")) dated++;
  }
}

console.log(`content-dates: lastmod for ${Object.keys(dates).length} URLs, ${moved.length} with a new date, ${dated} pages show their date.`);
