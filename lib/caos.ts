/**
 * Employment conditions from large Dutch collective agreements (cao's).
 * Hand-maintained from the cao parties' and pension funds' own publications;
 * every entry names its sources and the date it was last checked. Choosing a
 * cao only prefills fields, the user can still change everything.
 */

import type { JobProfile } from "./job-model.ts";

export type CaoPension = {
  fund: string;
  /** Total premium (employer + employee) as % of the pension base. */
  totalRatePct: number;
  /** Employee's part of the total premium, in % of that total. */
  employeeSharePct: number;
  /** Yearly amount on which no pension is built up. */
  franchise: number;
  /** Whether the holiday allowance counts as pensionable salary. */
  includesHoliday: boolean;
  /** The fund's cap on pensionable salary per year, when it is below the fiscal maximum. */
  maxSalary?: number;
  /** Year these figures apply to, only set while the fund has not published the current year's figures. */
  figuresYear?: number;
  sourceUrl: string;
};

export type Cao = {
  id: string;
  name: string;
  sector: string;
  /** Term of the agreement, written out in Dutch. */
  period: string;
  /** Full-time hours per week; prefills the full-time hours (not the contract hours). Null when the cao sets none. */
  fullTimeHours: number | null;
  /** Null when the cao leaves it to the employer; the field is then left alone. */
  holidayAllowancePct: number | null;
  /** End-of-year payment or 13th month as % of annual salary; 0 when there is none, null when the cao leaves it open. */
  yearEndBonusPct: number | null;
  /** Null when the pension scheme could not be verified; the pension fields are then left alone. */
  pension: CaoPension | null;
  sourceUrl: string;
  /** Short caveat shown with the prefilled values. */
  note?: string;
  /** ISO date the figures were last checked against the sources. */
  checkedOn: string;
  /** Hand-written arrangements of this cao that the calculator does not cover, each with its own source. */
  facts?: readonly CaoFact[];
  /**
   * What searchers mostly look for with this cao, when Search Console shows it: "yearEnd" puts the
   * 13th month first in the title and description.
   */
  focus?: "yearEnd";
};

/** One sentence about a cao's own arrangement, read at `sourceUrl` on `checkedOn`. */
export type CaoFact = { text: string; sourceUrl: string; checkedOn: string };

const CHECKED = "2026-11-16";
/** Date the 2027 pension figures were read at the funds' own premium pages. */
const CHECKED_2027 = "2026-12-22";
/** Date the cao terms for 2027, and the last pension funds, were checked. */
const CHECKED_CAO_2027 = "2026-12-23";
/** Date the late 2027 pension figures (Bpf Levensmiddelen, PH&C, Schoonmaak, bpfBOUW) were read at the funds. */
const CHECKED_LATE_2027 = "2027-01-01";
const MAX_SHARE_NOTE = "Het werknemersdeel van de pensioenpremie is het maximum dat je werkgever mag inhouden.";

/**
 * ABP 2027 (new scheme): 26.5% over (pensionable income − € 19.900), 70% employer / 30% employee.
 * That is the savings premium 24.40% + collective risk premiums and surcharges 1.27% + survivors'
 * risk premium 0.83%. The survivors' part has no franchise at ABP and the sector's disability
 * premium (0.90–2.00%, franchise € 30.850) is left out, as it was for 2026.
 */
const ABP: CaoPension = {
  fund: "ABP", totalRatePct: 26.5, employeeSharePct: 30, franchise: 19_900, includesHoliday: true,
  sourceUrl: "https://www.abp.nl/content/dam/abp/documenten/formulieren-tabellen/premietabel_2027.pdf",
};

/**
 * PFZW 2027: 25.9% over (pensionable salary − € 17.932); the split differs per cao. Total and
 * franchise come from PFZW itself; a cao-specific sourceUrl documents the split. The sectors had
 * not published their 2027 split yet on 22 December 2026, so those entries keep the 2026 one.
 */
const pfzw = (employeeSharePct: number, sourceUrl = "https://www.pfzw.nl/werkgevers/premie-en-factuur/premiepercentages-en-franchises.html"): CaoPension => ({
  fund: "PFZW", totalRatePct: 25.9, employeeSharePct, franchise: 17_932, includesHoliday: true, sourceUrl,
});

/** Arbeidsvoorwaardenakkoord sector politie 2025–2027 (the scanned agreement on open.overheid.nl). */
const POLITIE_AKKOORD = "https://open.overheid.nl/documenten/325e67f2-2b03-4564-9833-91a75cd33645/file";

export const CAOS: readonly Cao[] = [
  // Overheid en onderwijs (ABP)
  {
    id: "rijk", name: "Cao Rijk", sector: "Overheid", period: "1 januari – 31 december 2026, nieuw akkoord wacht op stemming van de leden",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 8.5, pension: ABP,
    sourceUrl: "https://www.caorijk.nl/cao-rijk/1.-algemeen/hoofdstuk-9/individueel-keuzebudget",
    note: "Vakantiegeld en 13e maand komen samen uit het Individueel Keuzebudget van 16,5%. Dat percentage verandert niet in het akkoord van 18 december 2026 voor de nieuwe cao.",
    checkedOn: CHECKED_CAO_2027,
    facts: [
      { text: "Je IKB is 16,5% van je salaris, met een minimum van € 452 per maand. Je kiest zelf in welke maand je het laat uitbetalen; kies je niets, dan krijg je het in december. Daarnaast krijg je elk jaar 64 IKB-uren, waarvan je er maximaal 32 kunt laten uitbetalen.",
        sourceUrl: "https://www.caorijk.nl/cao-rijk/1.-algemeen/hoofdstuk-9/individueel-keuzebudget", checkedOn: "2026-12-07" },
      { text: "In augustus 2026 kreeg je een eenmalige cao-uitkering: € 1.400 tot en met schaal 5, € 1.200 in schaal 6 tot en met 10 en € 1.000 vanaf schaal 11, bij een volledige werkweek van 36 uur op 1 augustus 2026.",
        sourceUrl: "https://www.caorijk.nl/cao-rijk/1.-algemeen/hoofdstuk-6/eenmalige-cao-uitkeringen", checkedOn: "2026-12-07" },
      { text: "Voor woon-werkverkeer krijg je sinds 1 juli 2026 tot € 0,23 per kilometer, met een maximum van € 459,95 per maand.",
        sourceUrl: "https://www.caorijk.nl/cao-rijk/1.-algemeen/hoofdstuk-10/woon-werkverkeer", checkedOn: "2026-12-07" },
      { text: "Thuiswerken levert € 2,45 netto per thuisgewerkte dag op, los van hoeveel uur je werkt. Voor je thuiswerkplek kun je eens per vijf kalenderjaren maximaal € 750 vergoed krijgen.",
        sourceUrl: "https://www.caorijk.nl/cao-rijk/1.-algemeen/hoofdstuk-11/thuiswerkvergoeding-en-voorzieningen-thuiswerkplek", checkedOn: "2026-12-07" },
    ],
  },
  {
    id: "gemeenten", name: "Cao Gemeenten", sector: "Overheid", period: "1 april 2025 – 31 maart 2027",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 9.05, pension: ABP,
    sourceUrl: "https://www.caogemeenten.nl/cao-gemeenten-2025-2027/individueel-keuzebudget",
    note: "Vakantiegeld en 13e maand komen samen uit het Individueel Keuzebudget van 17,05%.",
    checkedOn: CHECKED_2027,
    facts: [
      { text: "Je IKB bestaat uit drie delen: 8% van je salaris met toelagen en overwerk, 7,55% van je salaris en 1,5% van je salaris met een minimum van € 33,33. Je kiest elke maand zelf of je het laat uitbetalen; wat je niet besteedt, krijg je bij het salaris van december. Je kunt er ook tot 187 extra vakantie-uren per jaar mee kopen.",
        sourceUrl: "https://www.caogemeenten.nl/cao-gemeenten-2025-2027/individueel-keuzebudget", checkedOn: "2026-12-07" },
      { text: "Werk je op afgesproken dagen thuis, dan krijg je sinds 1 oktober 2025 € 2,40 thuiswerkvergoeding en € 0,85 internetvergoeding, allebei netto per dag. Een vast bedrag per kilometer voor woon-werkverkeer staat niet in de cao: dat bepaalt je gemeente zelf.",
        sourceUrl: "https://www.caogemeenten.nl/cao-gemeenten-2025-2027/salaris-salaristoeslagen-en-vergoedingen", checkedOn: "2026-12-07" },
      { text: "Voor de collectieve zorgverzekering krijg je in december € 296 als je salaris niet hoger is dan het maximum van schaal 6, en € 168 als het hoger is.",
        sourceUrl: "https://www.caogemeenten.nl/cao-gemeenten-2025-2027/salaris-salaristoeslagen-en-vergoedingen", checkedOn: "2026-12-07" },
      { text: "Naast je wettelijke vakantie-uren krijg je 57,6 bovenwettelijke vakantie-uren per jaar. Betaald ouderschapsverlof is maximaal 13 keer je wekelijkse arbeidsduur, doorbetaald tegen 80% tot en met het maximum van schaal 2, 70% tot en met schaal 4 en 50% daarboven.",
        sourceUrl: "https://www.caogemeenten.nl/cao-gemeenten-2025-2027/vakantie-en-verlof", checkedOn: "2026-12-07" },
    ],
  },
  {
    id: "politie", name: "Cao Politie", sector: "Overheid", period: "1 december 2025 – 15 december 2027",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 11.01, pension: ABP,
    sourceUrl: "https://www.politie.nl/binaries/content/assets/politie/nieuws/2025/juli/51e25177-8c49-473d-aa83-f2335a5bbab6.pdf",
    note: "Vakantiegeld en 13e maand komen samen uit het Individueel Keuzebudget van 19,01%. In 2026 was dat 17,86%; er kwam 1,15% bij omdat tweede paasdag, Hemelvaartsdag en tweede pinksterdag geen vrije feestdagen meer zijn. Het netto IKB-bedrag zit hier niet in.",
    checkedOn: CHECKED_CAO_2027,
    facts: [
      { text: "Je salaris gaat in deze cao vijf keer omhoog: met 1% per 1 december 2025, 2% per 1 maart 2026, 2% per 1 september 2026, 2% per 1 januari 2027 en 1,5% per 1 juli 2027.",
        sourceUrl: POLITIE_AKKOORD, checkedOn: "2026-12-17" },
      { text: "Per 1 december 2025 en per 1 september 2026 kreeg je een eenmalige uitkering van € 1.100 bruto bij een dienstverband van 36 uur, naar rato bij minder uren. Over die uitkering bouw je ook pensioen op.",
        sourceUrl: POLITIE_AKKOORD, checkedOn: "2026-12-17" },
      { text: "Naast je IKB-bruto krijg je een IKB-netto van € 515,91 in 2026, € 538,61 in 2027 en € 542,62 in 2028. Je kunt het ook gebruiken om je studieschuld bij DUO af te lossen, en daarvoor jaarlijks € 300 netto declareren.",
        sourceUrl: POLITIE_AKKOORD, checkedOn: "2026-12-17" },
      { text: "Vanaf 1 januari 2027 kun je met je IKB-bruto maximaal 108,8 vakantie-uren per jaar kopen bij een dienstverband van 36 uur, in plaats van 28,8 uur. Daarmee vervalt de jaarlijkse aanvraag om minder uren te werken.",
        sourceUrl: POLITIE_AKKOORD, checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "primair-onderwijs", name: "Cao Primair onderwijs", sector: "Onderwijs", period: "1 november 2025 – 28 februari 2027",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 8.33, pension: ABP,
    sourceUrl: "https://www.cnv.nl/documents/5312/Cao_PO_2025-2027.pdf",
    note: "De oktobertoelage is een vast bedrag; vul die in bij bonus als je hem krijgt.",
    checkedOn: CHECKED_2027,
    facts: [
      { text: "Je salaris ging op 1 november 2025 met 4,6% omhoog en op 1 november 2026 met nog eens 1,2%. Beide verhogingen tellen mee voor je pensioenopbouw.",
        sourceUrl: "https://www.cnv.nl/documents/5312/Cao_PO_2025-2027.pdf", checkedOn: "2026-12-17" },
      { text: "Voor woon-werkverkeer krijg je € 0,18 netto per kilometer, ongeacht je vervoermiddel. De eerste 5 kilometer en alles boven 25 kilometer enkele reis worden niet vergoed. Je krijgt het in elf maandtermijnen; in augustus is er geen uitbetaling.",
        sourceUrl: "https://www.cnv.nl/documents/5312/Cao_PO_2025-2027.pdf", checkedOn: "2026-12-17" },
      { text: "Als leraar of onderwijsondersteuner heb je elk jaar recht op 123 PDI-uren voor professionalisering en duurzame inzetbaarheid. Daarnaast krijg je sinds 1 augustus 2026 een PDI-budget van € 555 per jaar, allebei naar rato van je werktijdfactor.",
        sourceUrl: "https://www.cnv.nl/documents/5312/Cao_PO_2025-2027.pdf", checkedOn: "2026-12-17" },
      { text: "Per kind heb je recht op 415 uur betaald ouderschapsverlof. In het eerste levensjaar van je kind krijg je 75% van je salaris door; neem je het later op, tot je kind 4 jaar is, dan is dat 55%.",
        sourceUrl: "https://www.cnv.nl/documents/5312/Cao_PO_2025-2027.pdf", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "voortgezet-onderwijs", name: "Cao Voortgezet onderwijs", sector: "Onderwijs", period: "1 november 2025 – 1 maart 2027",
    fullTimeHours: null, holidayAllowancePct: 8, yearEndBonusPct: 8.33, pension: ABP,
    sourceUrl: "https://www.cnv.nl/documents/5393/Herzien_CAO-VO_2025-2027_WEB.pdf",
    note: "Een voltijdbaan is 1.659 uur per jaar. De oktobertoelage is een vast bedrag; vul die in bij bonus als je hem krijgt.",
    checkedOn: CHECKED_2027,
    facts: [
      { text: "Je salaris ging op 1 november 2025 met 4,6% omhoog en op 1 november 2026 met nog eens 1,2%.",
        sourceUrl: "https://www.cnv.nl/documents/5393/Herzien_CAO-VO_2025-2027_WEB.pdf", checkedOn: "2026-12-17" },
      { text: "Woon je 8 kilometer of meer (enkele reis) van je school, dan krijg je € 0,19 per kilometer reiskostenvergoeding. Sinds 1 januari 2026 krijg je die over de hele afstand tot en met 35 kilometer enkele reis.",
        sourceUrl: "https://www.cnv.nl/documents/5393/Herzien_CAO-VO_2025-2027_WEB.pdf", checkedOn: "2026-12-17" },
      { text: "Je krijgt elk jaar een basisbudget van 90 klokuren, bijvoorbeeld voor minder lesuren of minder andere taken. Vanaf 57 jaar kun je 50 uur daarvan als verlof opnemen, aangevuld met maximaal 120 uur extra verlof. Voor die extra uren betaal je een eigen bijdrage van 40% (maximumschaal 1 tot en met 8) of 50% (maximumschaal 9 of hoger).",
        sourceUrl: "https://www.cnv.nl/documents/5393/Herzien_CAO-VO_2025-2027_WEB.pdf", checkedOn: "2026-12-17" },
      { text: "Als leraar heb je per schooljaar recht op 83 klokuren voor professionalisering; als onderwijsondersteuner op 40 uur, plus 43 uur met een professionaliseringsplan. Daarnaast krijg je € 600 per schooljaar dat je zelf aan professionalisering besteedt.",
        sourceUrl: "https://www.cnv.nl/documents/5393/Herzien_CAO-VO_2025-2027_WEB.pdf", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "mbo", name: "Cao MBO", sector: "Onderwijs", period: "1 oktober 2026 – 1 maart 2028",
    fullTimeHours: null, holidayAllowancePct: 8, yearEndBonusPct: 8.33, pension: ABP,
    sourceUrl: "https://www.mboraad.nl/sites/default/files/2026-12/CAO%20MBO%202026-2028%202.0.pdf",
    note: "Een voltijdbaan is 1.659 uur per jaar. De nieuwe cao laat vakantiegeld en eindejaarsuitkering ongewijzigd.",
    checkedOn: CHECKED_2027,
    facts: [
      { text: "Je salaris ging met terugwerkende kracht op 1 juli 2026 met 4% omhoog, en op 1 januari 2027 met nog eens 3%.",
        sourceUrl: "https://www.mboraad.nl/sites/default/files/2026-12/CAO%20MBO%202026-2028%202.0.pdf", checkedOn: "2026-12-17" },
      { text: "Was je op 1 juli 2026 in dienst, dan kreeg je een eenmalige uitkering van € 1.700 bruto, naar rato van je werktijdfactor.",
        sourceUrl: "https://www.mboraad.nl/sites/default/files/2026-12/CAO%20MBO%202026-2028%202.0.pdf", checkedOn: "2026-12-17" },
      { text: "Zit je 10 jaar of minder van je AOW-leeftijd, werk je minstens 5 jaar aaneengesloten in het mbo en heb je een werktijdfactor van minstens 0,4, dan krijg je in cursusjaar 2026/2027 170 uur seniorenverlof. Vanaf cursusjaar 2027/2028 wordt dat één tegoed van 1.700 uur. Je betaalt een eigen bijdrage van 30% (carrièrepatroon 1 tot en met 8) of 45% (carrièrepatroon 9 of hoger) over de opgenomen uren.",
        sourceUrl: "https://www.mboraad.nl/sites/default/files/2026-12/CAO%20MBO%202026-2028%202.0.pdf", checkedOn: "2026-12-17" },
      { text: "Reis je met het openbaar vervoer naar je werk, dan krijg je die kosten volledig vergoed (trein tweede klas). Anders krijg je € 0,19 per kilometer, over maximaal 40 kilometer enkele reis.",
        sourceUrl: "https://www.mboraad.nl/sites/default/files/2026-12/CAO%20MBO%202026-2028%202.0.pdf", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "universiteiten", name: "Cao Nederlandse Universiteiten", sector: "Onderwijs", period: "1 juli 2026 – 30 juni 2027",
    fullTimeHours: 38, holidayAllowancePct: 8, yearEndBonusPct: 8.3, pension: ABP,
    sourceUrl: "https://www.universiteitenvannederland.nl/files/publications/CAO%20NU%202026-2027%20definitieve%20cao%20tekst%20%28schone%20versie%29%20dec%202026.pdf",
    checkedOn: CHECKED_2027,
    facts: [
      { text: "Op 1 juli 2026 ging je salaris met 3,1% omhoog, en daarna werden alle bedragen in de salaristabel met € 50 verhoogd. Gemiddeld is dat 4,1% erbij. De verhoging is uiterlijk in oktober 2026 uitbetaald.",
        sourceUrl: "https://www.universiteitenvannederland.nl/files/publications/CAO%20NU%202026-2027%20definitieve%20cao%20tekst%20%28schone%20versie%29%20dec%202026.pdf", checkedOn: "2026-12-17" },
      { text: "Was je op 1 juli 2026 in dienst, dan kreeg je uiterlijk in oktober 2026 een eenmalige uitkering van € 1.534 bruto bij een voltijdbaan.",
        sourceUrl: "https://www.universiteitenvannederland.nl/files/publications/CAO%20NU%202026-2027%20definitieve%20cao%20tekst%20%28schone%20versie%29%20dec%202026.pdf", checkedOn: "2026-12-17" },
      { text: "Bij een volledige werkweek van 38 uur heb je 232 vakantie-uren per jaar: 152 wettelijke en 80 bovenwettelijke uren.",
        sourceUrl: "https://www.universiteitenvannederland.nl/files/publications/CAO%20NU%202026-2027%20definitieve%20cao%20tekst%20%28schone%20versie%29%20dec%202026.pdf", checkedOn: "2026-12-17" },
      { text: "Voor thuiswerken krijg je € 2 per thuiswerkdag, of € 4 per week als je universiteit uitgaat van 2 thuiswerkdagen per week. Daarbovenop krijg je € 25 per maand internetvergoeding.",
        sourceUrl: "https://www.universiteitenvannederland.nl/files/publications/CAO%20NU%202026-2027%20definitieve%20cao%20tekst%20%28schone%20versie%29%20dec%202026.pdf", checkedOn: "2026-12-17" },
    ],
  },
  // Zorg en welzijn (PFZW)
  {
    id: "ziekenhuizen", name: "Cao Ziekenhuizen", sector: "Zorg", period: "1 februari 2025 – 31 januari 2027",
    fullTimeHours: 36, holidayAllowancePct: 8.33, yearEndBonusPct: 8.33, pension: pfzw(50),
    // Search Console, 15 Nov – 14 Dec 2026: "cao ziekenhuizen 13e maand" and variants at position 9 to 14.
    focus: "yearEnd",
    sourceUrl: "https://www.fnv.nl/getmedia/f920eb0e-c6c2-4fe0-a943-ad54741630f9/1158-ziekenhuizen-cao-01-02-2025-tm-31-01-2027-v20102025.pdf?ext=.pdf",
    checkedOn: CHECKED_2027,
  },
  {
    id: "vvt", name: "Cao VVT (verpleeg- en verzorgingshuizen, thuiszorg)", sector: "Zorg", period: "1 september 2026 – 15 september 2028",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 8.33,
    pension: pfzw(50, "https://www.actiz.nl/sites/default/files/2026-01/Salarisinformatie%202026%20%28versie%20januari%202026%29.pdf"),
    sourceUrl: "https://zoek.officielebekendmakingen.nl/stcrt-2025-25154.html",
    checkedOn: CHECKED,
  },
  {
    id: "gehandicaptenzorg", name: "Cao Gehandicaptenzorg", sector: "Zorg", period: "1 januari 2025 – 31 december 2026",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 8.33,
    pension: pfzw(50, "https://www.vgn.nl/system/files/2025-12/Belangrijke%20wijzigingen%20in%20de%20CAO%20Gehandicaptenzorg%20en%20wetgeving%20in%202026.pdf"),
    sourceUrl: "https://www.vgn.nl/system/files/2025-07/CAO%202025-2026_Juli2025_DEF.pdf",
    checkedOn: CHECKED,
  },
  {
    id: "ggz", name: "Cao GGZ", sector: "Zorg", period: "1 januari 2025 – 31 juli 2026, nieuwe cao in onderhandeling",
    fullTimeHours: 36, holidayAllowancePct: 8.33, yearEndBonusPct: 8.33, pension: pfzw(50),
    sourceUrl: "https://www.fnv.nl/getmedia/eaac7ec4-fdb8-425e-9f6f-da415ba034d7/1089-geestelijke-gezondheidszorg-ggz-cao-01-01-2025-tm-31-07-2026-v11062026.pdf?ext=.pdf",
    note: "De cao is verlopen, maar de afspraken blijven gelden tot er een nieuwe is.",
    checkedOn: CHECKED_2027,
  },
  {
    id: "sociaal-werk", name: "Cao Sociaal Werk", sector: "Welzijn", period: "1 augustus 2025 – 31 mei 2027",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 9.07,
    pension: pfzw(49.81, "https://www.sociaalwerk-werkt.nl/cao/pensioenpremies-2026"),
    sourceUrl: "https://www.sociaalwerk-werkt.nl/media/2184",
    note: "Vakantiegeld en eindejaarsuitkering komen samen uit het Individueel Keuzebudget van ruim 17%.",
    checkedOn: CHECKED,
    facts: [
      { text: "Je salaris ging op 1 oktober 2025 met 3,5% omhoog en op 1 oktober 2026 met 2,1%. Een loonsverhoging in 2027 staat niet in deze cao, die loopt tot en met 31 mei 2027.",
        sourceUrl: "https://www.sociaalwerk-werkt.nl/media/2184", checkedOn: "2026-12-17" },
      { text: "Werk je in het primaire proces in schaal 4 tot en met 9, dan krijg je een arbeidsmarkttoeslag van 1,13% bovenop je salaris. Die toeslag telt mee voor je vakantietoeslag, eindejaarsuitkering en pensioen.",
        sourceUrl: "https://www.sociaalwerk-werkt.nl/media/2184", checkedOn: "2026-12-17" },
      { text: "Naast je IKB bouw je een loopbaanbedrag op van 1,5% van je salaris, voor je ontwikkeling. Vanaf 30 jaar krijg je bij een voltijdbaan ook vitaliteitsuren: 7,2 uur per jaar tot en met 39 jaar, oplopend tot 36 uur vanaf 50 jaar.",
        sourceUrl: "https://www.sociaalwerk-werkt.nl/media/2184", checkedOn: "2026-12-17" },
      { text: "Heeft je werkgever een thuiswerkregeling, dan krijg je per volledige thuiswerkdag minimaal de fiscaal vrije thuiswerkvergoeding (€ 2,40 in 2025). Sinds 2026 vergoedt je werkgever op verzoek ook je vakbondscontributie voor FNV Zorg en Welzijn of CNV, netto.",
        sourceUrl: "https://www.sociaalwerk-werkt.nl/media/2184", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "kinderopvang", name: "Cao Kinderopvang", sector: "Welzijn", period: "1 januari 2025 – 31 december 2026, nieuw akkoord wacht op stemming van de leden",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 8,
    pension: pfzw(49.81, "https://www.kinderopvang-werkt.nl/nieuws/pensioenpremies-2026"),
    sourceUrl: "https://www.kinderopvang-werkt.nl/media/1699",
    note: "In het akkoord voor 2027 en 2028 gaat de eindejaarsuitkering van 8% naar 8,33%. De leden van de bonden stemmen daar nog over, dus we rekenen met 8%.",
    checkedOn: CHECKED_CAO_2027,
    facts: [
      { text: "Je salaris ging op 1 juli 2025 met 2,5% omhoog en op 1 september 2026 met 1,5%. Sinds 1 januari 2026 is je uursalaris minimaal € 16, bij een voltijdbaan € 2.506 per maand.",
        sourceUrl: "https://www.kinderopvang-werkt.nl/media/1699", checkedOn: "2026-12-17" },
      { text: "Werk je doordeweeks tussen 19.00 en 07.00 uur, dan krijg je 20% werkurentoeslag. Op zaterdag is dat 30% overdag en 40% 's avonds en 's nachts, op zon- en feestdagen 45%. In schaal 11 en hoger krijg je deze toeslag niet.",
        sourceUrl: "https://www.kinderopvang-werkt.nl/media/1699", checkedOn: "2026-12-17" },
      { text: "Bij een voltijdbaan krijg je 66 uur bovenwettelijk verlof per jaar, samen met je wettelijke uren 210 uur. Leg je uren in je levensfasebudget, dan verdubbelt je werkgever elk jaar de eerste 16 uur.",
        sourceUrl: "https://www.kinderopvang-werkt.nl/media/1699", checkedOn: "2026-12-17" },
      { text: "In 2026 is de vergoeding voor woon-werkverkeer tijdelijk verhoogd naar € 0,25 per kilometer. In het onderhandelaarsresultaat voor 2027–2028 wordt dat per 1 januari 2027 definitief. De leden stemmen daar nog over.",
        sourceUrl: "https://www.kinderopvang-werkt.nl/media/2284", checkedOn: "2026-12-25" },
      { text: "Op 14 december 2026 is een onderhandelaarsresultaat bereikt voor de cao 2027–2028; de leden stemmen erover tot eind januari 2027. Daarin stijgen de salarissen per 1 maart 2027 met 2,0% en per 1 september 2027 met 1,6%, en gaat de eindejaarsuitkering per 1 januari 2027 van 8% naar 8,33%.",
        sourceUrl: "https://www.kinderopvang-werkt.nl/nieuws/onderhandelaarsresultaat-bereikt-voor-cao-kinderopvang-2027-2028", checkedOn: "2026-12-17" },
    ],
  },
  // Handel, horeca en diensten
  {
    id: "supermarkten", name: "Cao Supermarkten (VGL)", sector: "Retail", period: "1 april 2026 – 1 april 2028",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "Bpf Levensmiddelen", totalRatePct: 27.6, employeeSharePct: 28.84, franchise: 20_269, includesHoliday: true, maxSalary: 82_543, sourceUrl: "https://werkgever.bpfl.nl/api/cms/media/49f71ca1-6a8d-40fd-a107-1f4003168244" },
    sourceUrl: "https://www.fnv.nl/getmedia/18c9c6e7-339c-46d3-963e-af97eb245d25/608-vgl-cao-2024-2026-v10032025.pdf?ext=.pdf",
    note: "De cao-tekst voor 2026-2028 is nog niet gepubliceerd; vakantiegeld en uren komen uit de vorige cao. Sommige ketens hebben een eigen pensioenregeling; check dan je loonstrook.",
    checkedOn: CHECKED_LATE_2027,
  },
  {
    id: "retail-non-food", name: "Cao Retail Non-Food", sector: "Retail", period: "1 januari 2026 – 31 december 2027",
    fullTimeHours: 38, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "Pensioenfonds Detailhandel", totalRatePct: 24.75, employeeSharePct: 25, franchise: 19_367, includesHoliday: true, maxSalary: 82_543, sourceUrl: "https://pensioenfondsdetailhandel.nl/content/Publicaties/Rekenvoorbeelden/Premieoverzicht-2027.pdf" },
    sourceUrl: "https://www.fnv.nl/getmedia/d5d6fe1c-9382-4a9f-9d77-709752ec5dd8/547-retail-non-food-cao-01-01-2026-tm-31-12-2027-v04022026.pdf?ext=.pdf",
    note: "In de woonbranche is voltijd 37 uur. Boven € 82.543 kan een aanvullende pensioenregeling gelden.",
    checkedOn: CHECKED_2027,
  },
  {
    id: "horeca", name: "Cao Horeca", sector: "Horeca", period: "1 januari – 31 december 2026, nog geen nieuwe cao",
    fullTimeHours: 38, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "PH&C", totalRatePct: 16.8, employeeSharePct: 50, franchise: 15_883, includesHoliday: true, maxSalary: 54_258, sourceUrl: "https://www.phenc.nl/werkgever/pensioen-bij-ons/pensioenadministratie/premiegegevens" },
    sourceUrl: "https://assets.khn.nl/uploads/downloads/Horeca-cao-2025-2026_2024-12-30-142048_kgjp.pdf",
    note: "Er is per 1 januari 2027 geen nieuwe horeca-cao. Werk je er al, dan houd je meestal de afspraken uit je contract. Daarnaast betaal je een kleine nabestaandenpremie van 0,17% van je salaris.",
    checkedOn: CHECKED_LATE_2027,
  },
  {
    id: "schoonmaak", name: "Cao Schoonmaak en glazenwassers", sector: "Schoonmaak", period: "1 juli 2026 – 30 juni 2028",
    fullTimeHours: 38, holidayAllowancePct: 8, yearEndBonusPct: 5,
    pension: { fund: "Pensioenfonds Schoonmaak", totalRatePct: 21.4, employeeSharePct: 50, franchise: 15_808, includesHoliday: true, maxSalary: 82_221, sourceUrl: "https://werkgevers.pensioenschoonmaak.nl/content/dam/dep-wg/bpfs/documenten/rekenregels/2027/Verkorte-premies-Schoonmaak.pdf" },
    sourceUrl: "https://comform.cnv.nl/action/attachment?s=r909EFIu0W1zHlPEPjF1W8iJ0BDDrZ0%2FceRRrhOuK7DEqCymFC%2F5b%2BJ%2BtUdwL9Ia6L6GbrsAhtunQaH5Npa7B3t%2Fyq8VDWa1hzQBPc%2BmjtquOaWNQ1OecbFCrF7qhH0%3D",
    note: "De eindejaarsuitkering krijg je na minimaal zes maanden in dienst. De franchise en het maximum zijn omgerekend van € 8,00 en € 41,61 per uur bij 38 uur per week.",
    checkedOn: CHECKED_LATE_2027,
  },
  {
    id: "uitzendkrachten-abu", name: "Cao Uitzendkrachten (ABU)", sector: "Uitzendwerk", period: "1 januari 2026 – 31 december 2028",
    fullTimeHours: null, holidayAllowancePct: null, yearEndBonusPct: null,
    pension: { fund: "StiPP", totalRatePct: 23.4, employeeSharePct: 32.05, franchise: 17_934, includesHoliday: true, sourceUrl: "https://www.stippensioen.nl/werkgever/pensioenadministratie/pensioengevend-loon-en-pensioengrondslag-berekenen/" },
    sourceUrl: "https://www.abu.nl/app/uploads/2026/09/CAO-voor-Uitzendkrachten-2026-2028-NL-webversie-mei-2026.pdf",
    note: "Vakantiegeld, 13e maand en uren volgen de regeling van de opdrachtgever (minimaal 8% vakantiegeld). De franchise is omgerekend van de voorlopige € 9,58 per uur voor 2027 bij 36 uur per week.",
    checkedOn: CHECKED_CAO_2027,
  },
  // Techniek, bouw en vervoer
  {
    id: "metaal-en-techniek", name: "Cao Metaal en Techniek", sector: "Techniek", period: "1 februari 2026 – 31 januari 2028",
    fullTimeHours: 38, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "PMT", totalRatePct: 27.98, employeeSharePct: 36.74, franchise: 19_892, includesHoliday: true, maxSalary: 102_241, sourceUrl: "https://www.pmt.nl/werkgever/pensioenadministratie/premie-berekenen/" },
    sourceUrl: "https://www.fnv.nl/getmedia/a448b42a-3973-4332-b70c-ef914eb250c7/529-metaal-en-techniek-metaalbewerkingsbedrijf-cao-01-02-2026-31-01-2028-v19032026.pdf?ext=.pdf",
    note: MAX_SHARE_NOTE,
    checkedOn: CHECKED_2027,
    facts: [
      { text: "Je salaris ging op 1 maart 2026 omhoog met 3% en stijgt op 1 maart 2027 met € 115 per maand (€ 105,77 bij betaling per vier weken). Was je op 1 november 2026 in dienst, dan kreeg je in november eenmalig € 132 bruto.",
        sourceUrl: "https://www.fnv.nl/getmedia/a448b42a-3973-4332-b70c-ef914eb250c7/529-metaal-en-techniek-metaalbewerkingsbedrijf-cao-01-02-2026-31-01-2028-v19032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "Bij een werkweek van gemiddeld 38 uur krijg je 200 vakantie-uren per jaar, meestal 25 dagen. Vanaf 55 jaar krijg je op 30 juni en op 31 december extra vakantie-uren: 8 uur op 55-jarige leeftijd, oplopend tot 50 uur vanaf 65 jaar. Ben je 55 tot en met 57, dan worden die extra uren vanaf 1 januari 2027 in loon uitbetaald, tenzij je uiterlijk 8 weken van tevoren laat weten dat je ze wilt houden.",
        sourceUrl: "https://www.fnv.nl/getmedia/a448b42a-3973-4332-b70c-ef914eb250c7/529-metaal-en-techniek-metaalbewerkingsbedrijf-cao-01-02-2026-31-01-2028-v19032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "In ploegendienst krijg je een toeslag van 14% van je maandsalaris. Een overuur op een gewone werkdag levert per uur 0,78% van je maandsalaris op voor de eerste twee uur en daarna 0,89%. Op zondag en op feestdagen is dat 1,12%.",
        sourceUrl: "https://www.fnv.nl/getmedia/a448b42a-3973-4332-b70c-ef914eb250c7/529-metaal-en-techniek-metaalbewerkingsbedrijf-cao-01-02-2026-31-01-2028-v19032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "Ben je lid van een vakbond die de cao heeft afgesloten, dan vergoedt je werkgever je hele contributie over 2026 netto als je op 1 februari 2026 lid en in dienst was. Voor de contributie over 2027 geldt hetzelfde als je op 1 januari 2027 lid en in dienst bent.",
        sourceUrl: "https://www.fnv.nl/getmedia/a448b42a-3973-4332-b70c-ef914eb250c7/529-metaal-en-techniek-metaalbewerkingsbedrijf-cao-01-02-2026-31-01-2028-v19032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "metalektro", name: "Cao Metalektro", sector: "Techniek", period: "1 januari – 31 december 2026, nieuw akkoord wacht op stemming van de leden",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "PME", totalRatePct: 27.98, employeeSharePct: 38.92, franchise: 19_892, includesHoliday: true, maxSalary: 103_712, sourceUrl: "https://www.pmepensioen.nl/rekencijfers" },
    sourceUrl: "https://www.fnv.nl/getmedia/5d171cbc-1373-43c9-9d71-06fd03042fbf/315-metalektro-cao-01-01-2026-tm-31-12-2026-v06032026.pdf?ext=.pdf",
    note: MAX_SHARE_NOTE,
    checkedOn: CHECKED_CAO_2027,
    facts: [
      { text: "Op 8 december 2026 is een onderhandelingsresultaat bereikt voor de cao 2027: je loon gaat op 1 januari 2027 omhoog met 1,5% plus € 75 bruto per maand bij een voltijdbaan, en op 1 oktober 2027 met nog eens 0,75%. De leden moeten er nog mee instemmen.",
        sourceUrl: "https://www.fnv.nl/nieuwsbericht/sectornieuws/metaal/2026/12/onderhandelingsresultaat-cao-metalektro-2027", checkedOn: "2026-12-17" },
      { text: "Je salaris ging op 1 januari 2026 omhoog met 2% plus € 43, voor een voltijder minimaal € 101,72. Was je op 1 november 2026 in dienst, dan kreeg je in november eenmalig € 100 netto.",
        sourceUrl: "https://www.fnv.nl/getmedia/5d171cbc-1373-43c9-9d71-06fd03042fbf/315-metalektro-cao-01-01-2026-tm-31-12-2026-v06032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "Naast je vakantie krijg je per jaar 104 vrije roosteruren, oftewel 13 vrije roosterdagen. Je hebt ook elk jaar recht op 1 doorbetaalde inzetbaarheidsdag van 8 uur, en je bouwt 2 opleidingsdagen (16 uur) per jaar op die je tot maximaal 5 dagen kunt sparen.",
        sourceUrl: "https://www.fnv.nl/getmedia/5d171cbc-1373-43c9-9d71-06fd03042fbf/315-metalektro-cao-01-01-2026-tm-31-12-2026-v06032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "Werk je in ploegendienst, dan krijg je een toeslag van 13,3% van je verdienste bij tweeploegendienst en 15,0% bij drieploegendienst. Voor overuren krijg je naast compensatie in tijd of geld een toeslag van 24,1% van je uurloon voor de eerste 2 uur, oplopend tot 82,8% op zondag en erkende feestdagen.",
        sourceUrl: "https://www.fnv.nl/getmedia/5d171cbc-1373-43c9-9d71-06fd03042fbf/315-metalektro-cao-01-01-2026-tm-31-12-2026-v06032026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "bouw-en-infra", name: "Cao Bouw & Infra", sector: "Bouw", period: "1 januari 2025 – 31 maart 2027",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "bpfBOUW", totalRatePct: 25.93, employeeSharePct: 36.64, franchise: 19_892, includesHoliday: true, maxSalary: 84_218.89, sourceUrl: "https://werkgevers.bpfbouw.nl/content/dam/dep-wg/bpfbouw/documenten/rekenregels/totaal/Verkorte%20versie%20premies%202027.pdf" },
    sourceUrl: "https://www.bter-bouw.nl/content/dam/bter/documenten/juridisch/cao%20bouw%20infra%202025%202027.pdf",
    note: "Pensioenpremie voor bouwplaatsmedewerkers; voor UTA-personeel is de verdeling iets anders.",
    checkedOn: CHECKED_LATE_2027,
    facts: [
      { text: "Je loon of salaris ging op 1 januari 2026 structureel omhoog met 4,0%, en op 1 januari 2027 met nog eens 1,5%.",
        sourceUrl: "https://www.bter-bouw.nl/content/dam/bter/documenten/juridisch/cao%20bouw%20infra%202025%202027.pdf", checkedOn: "2026-12-17" },
      { text: "Op de bouwplaats krijg je 20 roostervrije dagen (160 uur) per jaar, waarvan 10 collectieve dagen. Als uta-werknemer krijg je 15 roostervrije dagen (120 uur) die je zelf mag opnemen.",
        sourceUrl: "https://www.bter-bouw.nl/content/dam/bter/documenten/juridisch/cao%20bouw%20infra%202025%202027.pdf", checkedOn: "2026-12-17" },
      { text: "Als uta-werknemer krijg je voor woon-werkverkeer € 0,23 per kilometer. Op de bouwplaats krijg je reiskosten als je in totaal meer dan 15 kilometer per dag reist, bijvoorbeeld € 0,32 per kilometer met de auto als je werkgever dat vervoermiddel aanwijst. Neem je op verzoek van je werkgever collega's mee in je eigen auto, dan krijg je vanaf 1 januari 2027 een bestuurderstoeslag van € 6,86 tot € 13,20 per dag, afhankelijk van de afstand.",
        sourceUrl: "https://www.bter-bouw.nl/content/dam/bter/documenten/juridisch/cao%20bouw%20infra%202025%202027.pdf", checkedOn: "2026-12-17" },
      { text: "Werk je op de bouwplaats over, dan krijg je je uurloon plus een toeslag: 25% voor de eerste drie overuren per dag direct voor of na je rooster, 50% voor andere overuren tussen maandag 05.00 uur en zaterdag 21.00 uur, en 100% in het weekend daarna en op feestdagen. Je kunt de toeslag ook in vrije tijd laten uitkeren.",
        sourceUrl: "https://www.bter-bouw.nl/content/dam/bter/documenten/juridisch/cao%20bouw%20infra%202025%202027.pdf", checkedOn: "2026-12-17" },
    ],
  },
  {
    id: "beroepsgoederenvervoer", name: "Cao Beroepsgoederenvervoer", sector: "Transport", period: "1 januari – 31 december 2027",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "Pensioenfonds Vervoer", totalRatePct: 30, employeeSharePct: 33.87, franchise: 19_832, includesHoliday: true, maxSalary: 82_543, sourceUrl: "https://www.pfvervoer.nl/sites/default/files/documenten/kerncijfers-2027.pdf" },
    sourceUrl: "https://www.fnv.nl/getmedia/8722c0b0-ecb3-4b77-afa1-561a9b5bae1c/498-beroepsgoederenvervoer-over-de-weg-en-verhuur-van-mobiele-kranen-cao-01-01-2026-tm-31-12-2026-v10022026.pdf?ext=.pdf",
    note: "Daarnaast betaal je zelf een WIA-premie van 0,8% over dezelfde grondslag.",
    checkedOn: CHECKED_LATE_2027,
    facts: [
      { text: "De vakbondsleden hebben ingestemd met de cao voor 2027, die op 1 januari 2027 is ingegaan. Bij de FNV stemde 84,10% voor.",
        sourceUrl: "https://www.fnv.nl/nieuwsbericht/sectornieuws/vervoer/2026/12/cao-beroepsgoederenvervoer-2027-akkoord", checkedOn: "2027-01-01" },
      { text: "De lonen in schaal A tot en met H en de bruto vergoedingen gingen op 1 januari 2027 met 4% omhoog. De ploegentoeslagen gingen naar 9,5% tot 11%, 12% tot 13,5% en 14,5% tot 16%.",
        sourceUrl: "https://www.fnv.nl/getmedia/21bc662a-8a18-4408-965c-dbb916fd0c57/Onderhandelingsresultaat-cao-Beroepsgoederenvervoer-2027.pdf", checkedOn: "2026-12-17" },
      { text: "Voor woon-werkverkeer krijg je in 2026 € 0,23 per kilometer, over maximaal 35 kilometer enkele reis en zonder de eerste 10 kilometer. Je krijgt dus hooguit € 5,75 per enkele reis.",
        sourceUrl: "https://www.fnv.nl/getmedia/8722c0b0-ecb3-4b77-afa1-561a9b5bae1c/498-beroepsgoederenvervoer-over-de-weg-en-verhuur-van-mobiele-kranen-cao-01-01-2026-tm-31-12-2026-v10022026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "Onderweg krijg je een netto verblijfkostenvergoeding. Bij een eendaagse rit is dat in 2026 € 0,83 per uur als je langer dan 4 uur weg bent, en op tussenliggende dagen van een meerdaagse rit € 65,04 per dag.",
        sourceUrl: "https://www.fnv.nl/getmedia/8722c0b0-ecb3-4b77-afa1-561a9b5bae1c/498-beroepsgoederenvervoer-over-de-weg-en-verhuur-van-mobiele-kranen-cao-01-01-2026-tm-31-12-2026-v10022026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
      { text: "Volgens de cao van 2026 kreeg je in ploegendienst een toeslag van minimaal 8,75% en maximaal 10% van je functieloon bij een vroege en late dienst, 11,25% tot 12,5% bij een dag- en nachtdienst, en 13,75% tot 15% bij drie of meer ploegen. Bij eendaagse ritten krijg je voor diensturen tussen 21.00 en 05.00 uur 19% toeslag op je uurloon.",
        sourceUrl: "https://www.fnv.nl/getmedia/8722c0b0-ecb3-4b77-afa1-561a9b5bae1c/498-beroepsgoederenvervoer-over-de-weg-en-verhuur-van-mobiele-kranen-cao-01-01-2026-tm-31-12-2026-v10022026.pdf?ext=.pdf", checkedOn: "2026-12-17" },
    ],
  },
];

export function findCao(id: string): Cao | undefined {
  return CAOS.find((cao) => cao.id === id);
}

/** Fragment key the cao pages use to open the calculator with that cao picked (#cao=ziekenhuizen). */
export const PREFILL_CAO_PARAM = "cao";

/** The cao in a prefill link, or null when there is none or it is unknown. */
export function readPrefillCao(url: URL): Cao | null {
  const id = new URLSearchParams(url.hash.replace(/^#/, "")).get(PREFILL_CAO_PARAM);
  return (id && findCao(id)) || null;
}

/** Salary fields to set when the user picks this cao. Gross salary and contract hours are left alone. */
export function caoSalaryPatch(cao: Cao): Partial<JobProfile["salary"]> {
  return {
    caoId: cao.id,
    // Needed to scale the pension franchise for part-timers; 0 when the cao sets no full-time week.
    fullTimeHours: cao.fullTimeHours ?? 0,
    ...(cao.holidayAllowancePct !== null && { holidayAllowancePct: cao.holidayAllowancePct }),
    ...(cao.yearEndBonusPct !== null && { yearEndBonusPct: cao.yearEndBonusPct }),
    ...(cao.pension && {
      pensionMode: "scheme" as const,
      pensionTotalRatePct: cao.pension.totalRatePct,
      pensionEmployeeSharePct: cao.pension.employeeSharePct,
      pensionFranchise: cao.pension.franchise,
      pensionIncludesHoliday: cao.pension.includesHoliday,
      pensionMaxSalary: cao.pension.maxSalary ?? 0,
    }),
  };
}

/**
 * Salary fields to reset when the user sets the cao back to "Geen / zelf invullen":
 * what that cao filled in returns to the plain defaults (legal 8% holiday pay, no
 * 13th month, the pension amount the user entered before), so no cao terms stay hidden in the result.
 */
export function caoClearPatch(cao: Cao | undefined): Partial<JobProfile["salary"]> {
  return {
    caoId: "",
    fullTimeHours: 0,
    ...(cao?.holidayAllowancePct != null && { holidayAllowancePct: 8 }),
    ...(cao?.yearEndBonusPct != null && { yearEndBonusPct: 0 }),
    ...(cao?.pension && { pensionMode: "monthly" as const }),
  };
}

/** "Vakantiegeld, 13e maand en pensioen": only the parts this cao fills in. */
export function caoFilledText(cao: Cao): string {
  const parts = [
    cao.holidayAllowancePct !== null ? "vakantiegeld" : null,
    cao.yearEndBonusPct !== null ? "13e maand" : null,
    cao.pension ? "pensioen" : null,
  ].filter((part): part is string => part !== null);
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} en ${parts[parts.length - 1]}` : parts[0] ?? "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "16 november 2026" for an ISO date. */
const isoDateText = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

export function checkedOnText(cao: Cao): string {
  return isoDateText(cao.checkedOn);
}

/** Says so when the pension fund's figures are still last year's; "" when they are current. */
export function oldPensionFiguresText(cao: Cao): string {
  const year = cao.pension?.figuresYear;
  return year ? `${cao.pension!.fund} heeft de premies voor ${year + 1} nog niet gepubliceerd, dus we rekenen met die van ${year}.` : "";
}

/** The latest date on which one of the cao's own facts was checked, written out; "" without facts. */
export function factsCheckedText(cao: Cao): string {
  const latest = cao.facts?.map((fact) => fact.checkedOn).sort().at(-1);
  return latest ? isoDateText(latest) : "";
}
