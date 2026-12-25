/**
 * The date a page's text last changed, from content-dates.json (build time only). A page
 * that is not in the file yet gets today; the postbuild corrects any date that moves.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { amsterdamDate, type ContentDates } from "./content-dates.ts";
import { SITE_URL } from "./site.ts";

let cache: ContentDates | undefined;

export function pageChangedDate(path: string): string {
  cache ??= JSON.parse(readFileSync(join(process.cwd(), "content-dates.json"), "utf8")) as ContentDates;
  return cache[`${SITE_URL}${path}`]?.changed ?? amsterdamDate();
}
