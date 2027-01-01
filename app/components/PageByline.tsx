import Link from "next/link";
import { dutchDate } from "../../lib/content-dates";
import { SITE_NAME } from "../../lib/site";

/** "Door Nettoplaatje · Bijgewerkt op 17 december 2026", with the date the postbuild keeps current. */
export default function PageByline({ date, note }: { date: string; note?: string }) {
  return <p className="article-meta">Door <Link href="/over#makers">{SITE_NAME}</Link> · Bijgewerkt op <time data-lastmod="1" dateTime={date}>{dutchDate(date)}</time>{note && <> · {note}</>}</p>;
}
