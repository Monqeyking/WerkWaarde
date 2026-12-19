# Nettoplaatje (nettoplaatje.nl)

Free Dutch calculator site: what a job really yields net. It covers:

- bruto-netto, pension and cao terms;
- mobility (lease car, mobility budget, own car);
- travel costs and travel time;
- toeslagen, part-time work and a total job comparison.

Read [the shared workflow](README.md#werkwijze) before editing content, preparing a PR or deploying. Use the sections relevant to the task. This repository is also a reference for the website-builder skills when those are available.

## Context

- **Operator:** Monqifyx (KvK 42199903), the user's own brand. Do not publish an address: `OPERATOR.address` in `lib/site.ts` stays empty.
- **Goals, in order:**
  1. a genuinely useful tool;
  2. AdSense revenue;
  3. growing the Monqifyx portfolio;
  4. traffic to Virtrust through labelled house ads (`lib/ads.ts`).

  Results stay neutral, with no Virtrust branding in the tool.
- **The site must earn money, not cost it:** propose free solutions only.
- **Language:** communicate with the user in Dutch. Use English for /en and Dutch elsewhere.
- **Advice style:** pragmatic; lead with the common practical option.

## Stack and commands

Next.js 16 static export (`output: "export"`) and React 19 on Cloudflare Workers static assets. No server: all calculations run in the browser.

```bash
npm run dev            # dev server
npm test               # node --test, tests/**/*.test.ts (lib/ imports use .ts)
npm run typecheck
npm run lint
npm run build          # static export, language tags and sitemap dates
npm start              # wrangler dev on http://127.0.0.1:3000
npm run deploy         # build + wrangler deploy + IndexNow ping of changed pages
npm run indexnow -- --dry-run   # show which pages IndexNow would submit
npm run build:extension  # Chrome extension -> extension/dist + zip
```

- Preview configs in `.claude/launch.json`: `nettoplaatje-dev`, `nettoplaatje-dev-preview-years` (shows unpublished tax years) and `nettoplaatje-prod`.
- Use 127.0.0.1, not localhost, in the browser pane, curl and seomator.

## Hosting

- **Cloudflare:** Worker `nettoplaatje`, with custom domains for `nettoplaatje.nl` and `www.nettoplaatje.nl` (`wrangler.jsonc`).
- **Security headers:** in `public/_headers`. Framing is allowed only on `/embed/*`.
- **AI crawler policy (Cloudflare):** Search allow, Training disallow, Agents allow. robots.txt contains no AI rules of its own.
- **Contact:** info@nettoplaatje.nl, an alias on the user's Microsoft 365 account.
- Use the latest remote `main` of `Monqeyking/WerkWaarde` for new branches. Cloudflare serves production. The old Vercel project (`werk-waarde`) was deleted on 19 December 2026, so there are no PR previews.
- **Indexing:** the site is verified in Search Console as a domain property, with the sitemap submitted. Bing was imported from Search Console.
- Follow [the production checks](README.md#livecontrole) on macOS and Windows.

## Data and update moments

- **`lib/tax-years.ts`:** tax, toeslagen and combinatiekorting per year.
  - A year with `published: false` is calculated and tested but hidden.
  - 2027 is provisional. Finalise it after the Eerste Kamer vote (15 Dec 2026) against the official Belastingdienst tables, then set `published: true` and review the static "2026" copy.
  - Every Prinsjesdag and 1 January, check against the Belastingdienst.
- **`lib/caos.ts`:** cao terms and pension, with sources and `checkedOn` per entry. Check after new cao agreements and the yearly pension premiums (around December).
- **`lib/articles.ts`:** articles with an `updated` date. Bump it when the content changes.
- **Sources and dates:** every figure needs a source. Look figures up at the source, never from memory.
- **`content-dates.json`:** the date each page's text last changed, used for `<lastmod>` on every sitemap URL. The postbuild (`scripts/content-dates.mjs`) updates it whenever page text changes, so commit it together with that change, also when it changes during `npm run deploy`. Never edit dates by hand, and never reset it: that would make every page look changed today.
- Preserve the production ad configuration. While review is pending, leave `NEXT_PUBLIC_ADSENSE_SLOT_CONTENT` empty and retain verification, ads.txt and labelled house ads. After approval, verify the intended slot (previously `2768796735`) and obtain authorization before activating it.
- **New calculation year:** bump the extension version (`extension/static/manifest.json`) and rebuild the zip.

## Conventions

- Every page uses `pageMetadata()` from `lib/seo.ts`. A page's own openGraph replaces the layout's.
- Titles are at most 60 characters including " | Nettoplaatje"; otherwise use `title.absolute`. Descriptions are 120–160 characters. Tests check every generated page.
- New logic in `lib/` gets a test. Generated pages (amounts, cao's) need their own numbers and FAQ.
- Ads stay away from inputs, buttons and results, and keep their space reserved. There are no ads in `/embed/*` (`AdSenseHead` skips it).
- Prefill links use the URL fragment, for example `/bruto-netto#bruto=3500&cao=ziekenhuizen`.
- Update the privacy page (and its date) when the site starts processing anything new.
- Make one logical change per commit, with no unrelated work in the same commit.

## Permissions

Push, merge, deploy or change Cloudflare or DNS only within the user’s authorization for this task. An explicit request already covers the named steps. Ask only for missing authorization.
