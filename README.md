# Nettoplaatje

Gratis, onafhankelijke rekentool die laat zien wat een baan je netto écht oplevert:
salaris, pensioen, mobiliteit (leaseauto, mobiliteitsbudget, eigen auto), reiskosten,
reistijd en werkgerelateerde kosten.

Gebouwd met Next.js (App Router) als statische export en gehost op Cloudflare (Workers
static assets, gratis plan). Alle berekeningen draaien in de browser; er wordt niets op
een server opgeslagen.

## Ontwikkelen

Vereist Node.js 22.18 of nieuwer (voor het direct draaien van TypeScript-tests).

```bash
npm install
npm run dev        # lokale ontwikkelserver op http://127.0.0.1:3000
npm test           # unit tests van de rekenlogica (node:test)
npm run lint
npm run typecheck
npm run build      # statische export naar out/
npm start          # serveert out/ lokaal met wrangler
npm run deploy     # build, Cloudflare-upload en IndexNow (na toestemming)
```

Na de build kopieert `scripts/flatten-segments.mjs` de prefetch-bestanden van Next naar
de platte namen die de client opvraagt. Configuratie staat in `wrangler.jsonc`,
beveiligingsheaders in `public/_headers`.

## Werkwijze

### SEO en inhoud

- Begin bij de vraag van de bezoeker. Vergelijk in Search Console zoektermen, pagina’s, klikken, vertoningen en positie over gelijke perioden. Noteer de meetperiode. Gebruik bij weinig gegevens de cijfers als aanwijzing.
- Controleer bij indexeringsmeldingen de voorbeeld-URL’s. Een omleiding van HTTP of www naar de juiste HTTPS-pagina is gewenst. Bij ‘Gevonden, momenteel niet geïndexeerd’ controleer je de bereikbaarheid, canonical, robots, sitemap, interne links en inhoud voordat je een oorzaak noemt.
- Verbeter eerst de bestaande pagina die de vraag beantwoordt. Geef een concreet antwoord in de introductie, gebruik een passende titel en link vanuit relevante uitleg. Voeg alleen een nieuwe pagina toe als deze een eigen vraag of berekening uitwerkt.
- Bereken voorbeelden met het bestaande model in `lib/`. Benoem aannames, belastingjaar en afronding. Test grensgevallen en controleer of een voorbeeldlink de calculator goed invult en andere instellingen behoudt.
- Controleer cijfers bij de oorspronkelijke bron. Koppel elk artikel via de slug aan `lib/article-sources.ts`. Houd de zichtbare auteur en datums gelijk aan de gestructureerde gegevens. Bewaar de oorspronkelijke publicatiedatum in `published` voordat je `updated` wijzigt. Verander `checkedOn` alleen na controle van de betreffende bron.
- Bekijk voor AdSense de sitestatus en het Beleidscentrum afzonderlijk. Noteer alleen bevestigde afwijsredenen. Laat een lopende aanvraag intact. Controleer de verificatietag, `ads.txt`, toestemmingsmelding en advertentieplaatsing. Houd embeds vrij van advertenties.

### Van wijziging naar productie

1. Controleer `git status -sb` en behoud lokaal werk. Voer `git fetch origin` uit en start nieuw werk vanaf `origin/main`. Ga bij een bestaande PR verder op de bijbehorende branch.
2. Draai voor code en inhoud `npm test`, `npm run lint`, `npm run typecheck` en `npm run build`. Bekijk de gewijzigde pagina’s in de statische export en test interacties ook op mobiel. Controleer de diff van `content-dates.json` en commit de gegenereerde wijzigingen samen met de inhoud. Onderzoek onverwachte datumwijzigingen. Voor uitsluitend documentatie volstaan een diff- en linkcontrole.
3. Beschrijf in de PR het probleem, de wijzigingen, de tests en wat nog onzeker is. Er draaien geen GitHub-checks, dus de lokale controles uit stap 2 gelden als check. Controleer de exacte commit vóór de merge. Gebruik een fast-forward als dat mogelijk is zonder geschiedenis te herschrijven. Controleer daarna de PR-status en de commit op `origin/main`.
4. Volg de toestemming voor de huidige opdracht. Een PR openen omvat op zichzelf geen merge of publicatie. Voor uitsluitend documentatie is geen productie-uitrol nodig.
5. Controleer voor een geautoriseerde uitrol de schone checkout van de gemergede commit, het Cloudflare-account Monqifyx, Worker `nettoplaatje` en de huidige productieversie. Controleer alle vereiste buildvariabelen uit `.env.example`. Een verse clone bevat geen `.env.local`. Voorkom verlies van contactgegevens, analytics en AdSense-verificatie. Houd previewjaren uitgeschakeld. Commit geen lokale configuratie of inloggegevens.
6. Gebruik `npm run deploy` voor de volledige uitrol. Dit voert ook IndexNow uit. Bekijk bij een verse checkout eerst `npm run indexnow -- --dry-run` na de build. Zonder lokale verzendhistorie kunnen alle URL’s geselecteerd worden. Controleer bij een fout welke stap al is geslaagd voordat je opnieuw publiceert.

### Livecontrole

- Controleer de actieve Cloudflare-versie en vergelijk de gewijzigde inhoud op [Nettoplaatje](https://nettoplaatje.nl) met de export in `out/`.
- Vergelijk [de live sitemap](https://nettoplaatje.nl/sitemap.xml) met de build. Controleer alle opgenomen URL’s op HTTP 200 zonder omleiding, een eigen canonical, unieke titel, één H1 en ongewenste `noindex`. Controleer interne links en of scripts en stylesheets laden.
- Test HTTP en www op doorverwijzing met behoud van pad. Controleer `/robots.txt`, `/ads.txt` en `/embed/bruto-netto`. Test gewijzigde interacties met voorbeeldgegevens in een apart browserprofiel.
- Rapporteer PR, commit, productieversie, uitgevoerde controles en eventuele afwijkingen. Een succesvolle IndexNow-melding bevestigt ontvangst. Volg Google-indexering via Search Console en goedkeuring via AdSense.

## Structuur

- `app/` — pagina's en componenten
- `lib/calculator.ts` — bruto-netto, pensioen, leaseauto, mobiliteitsbudget, eigen auto
- `lib/work-costs.ts` — kosten van een werkpatroon (kantoordagen, reizen, opvang)
- `lib/job-model.ts` — gedeeld datamodel `{ huidige baan, nieuwe baan }` dat alle
  calculators en het totaaloverzicht vullen, met opslag in de browser
- `tests/` — unit tests; voeg bij elke wijziging in de rekenlogica een test toe

Imports binnen `lib/` gebruiken de `.ts`-extensie, zodat Node de tests zonder bundler
kan draaien.

## Fiscale tarieven bijwerken

De tarieven staan per jaar in `lib/tax-years.ts` (belasting, heffingskortingen,
toeslagen, combinatiekorting). Een jaar met `published: false` wordt berekend en getest
maar niet getoond. Controleer de tarieven elk jaar rond Prinsjesdag en 1 januari tegen
de bronnen van de Belastingdienst, en werk de tests bij. Cao-gegevens staan in
`lib/caos.ts`, elk met bron en controledatum.

## Omgevingsvariabelen

Zie `.env.example`. Ze worden tijdens de build ingebakken, dus zet ze in `.env.local`
op de machine die `npm run deploy` draait:

- `NEXT_PUBLIC_SITE_URL` — publieke URL, gebruikt voor sitemap en robots
- `NEXT_PUBLIC_CONTACT_EMAIL` — contactadres op privacy- en contactpagina
- `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` — `ca-pub-…`; genereert ook `/ads.txt`
- `NEXT_PUBLIC_ADSENSE_SLOT_CONTENT` — advertentie-unit
- `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` — token van Cloudflare Web Analytics (bezoekcijfers
  zonder cookies); leeg = geen statistieken. De privacypagina past zich hierop aan.

## Iconen

`node scripts/build-icons.mjs` tekent `app/apple-icon.png` en `public/icon-192.png` /
`icon-512.png` uit dezelfde vormen als `app/icon.svg`. Alleen opnieuw draaien als het
logo verandert.
