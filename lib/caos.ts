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
  },
  {
    id: "primair-onderwijs", name: "Cao Primair onderwijs", sector: "Onderwijs", period: "1 november 2025 – 28 februari 2027",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 8.33, pension: ABP,
    sourceUrl: "https://www.cnv.nl/documents/5312/Cao_PO_2025-2027.pdf",
    note: "De oktobertoelage is een vast bedrag; vul die in bij bonus als je hem krijgt.",
    checkedOn: CHECKED_2027,
  },
  {
    id: "voortgezet-onderwijs", name: "Cao Voortgezet onderwijs", sector: "Onderwijs", period: "1 november 2025 – 1 maart 2027",
    fullTimeHours: null, holidayAllowancePct: 8, yearEndBonusPct: 8.33, pension: ABP,
    sourceUrl: "https://www.cnv.nl/documents/5393/Herzien_CAO-VO_2025-2027_WEB.pdf",
    note: "Een voltijdbaan is 1.659 uur per jaar. De oktobertoelage is een vast bedrag; vul die in bij bonus als je hem krijgt.",
    checkedOn: CHECKED_2027,
  },
  {
    id: "mbo", name: "Cao MBO", sector: "Onderwijs", period: "1 oktober 2026 – 1 maart 2028",
    fullTimeHours: null, holidayAllowancePct: 8, yearEndBonusPct: 8.33, pension: ABP,
    sourceUrl: "https://www.mboraad.nl/sites/default/files/2025-10/CAO%20MBO%202025-2026%20-%20def%202.pdf",
    note: "Een voltijdbaan is 1.659 uur per jaar. De nieuwe cao laat vakantiegeld en eindejaarsuitkering ongewijzigd.",
    checkedOn: CHECKED_2027,
  },
  {
    id: "universiteiten", name: "Cao Nederlandse Universiteiten", sector: "Onderwijs", period: "1 juli 2026 – 30 juni 2027",
    fullTimeHours: 38, holidayAllowancePct: 8, yearEndBonusPct: 8.3, pension: ABP,
    sourceUrl: "https://www.universiteitenvannederland.nl/files/publications/UNL-20879-10-CAO%20Nederlandse%20Universiteiten%20NL%202025-2026_0.pdf",
    checkedOn: CHECKED_2027,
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
  },
  {
    id: "kinderopvang", name: "Cao Kinderopvang", sector: "Welzijn", period: "1 januari 2025 – 31 december 2026, nieuw akkoord wacht op stemming van de leden",
    fullTimeHours: 36, holidayAllowancePct: 8, yearEndBonusPct: 8,
    pension: pfzw(49.81, "https://www.kinderopvang-werkt.nl/nieuws/pensioenpremies-2026"),
    sourceUrl: "https://www.kinderopvang-werkt.nl/media/1699",
    note: "In het akkoord voor 2027 en 2028 gaat de eindejaarsuitkering van 8% naar 8,33%. De leden van de bonden stemmen daar nog over, dus we rekenen met 8%.",
    checkedOn: CHECKED_CAO_2027,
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
  },
  {
    id: "metalektro", name: "Cao Metalektro", sector: "Techniek", period: "1 januari – 31 december 2026, nieuw akkoord wacht op stemming van de leden",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "PME", totalRatePct: 27.98, employeeSharePct: 38.92, franchise: 19_892, includesHoliday: true, maxSalary: 103_712, sourceUrl: "https://www.pmepensioen.nl/rekencijfers" },
    sourceUrl: "https://www.fnv.nl/getmedia/5d171cbc-1373-43c9-9d71-06fd03042fbf/315-metalektro-cao-01-01-2026-tm-31-12-2026-v06032026.pdf?ext=.pdf",
    note: MAX_SHARE_NOTE,
    checkedOn: CHECKED_CAO_2027,
  },
  {
    id: "bouw-en-infra", name: "Cao Bouw & Infra", sector: "Bouw", period: "1 januari 2025 – 31 maart 2027",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "bpfBOUW", totalRatePct: 25.93, employeeSharePct: 36.64, franchise: 19_892, includesHoliday: true, maxSalary: 84_218.89, sourceUrl: "https://werkgevers.bpfbouw.nl/content/dam/dep-wg/bpfbouw/documenten/rekenregels/totaal/Verkorte%20versie%20premies%202027.pdf" },
    sourceUrl: "https://www.bter-bouw.nl/content/dam/bter/documenten/juridisch/cao%20bouw%20infra%202025%202027.pdf",
    note: "Pensioenpremie voor bouwplaatsmedewerkers; voor UTA-personeel is de verdeling iets anders.",
    checkedOn: CHECKED_LATE_2027,
  },
  {
    id: "beroepsgoederenvervoer", name: "Cao Beroepsgoederenvervoer", sector: "Transport", period: "1 januari – 31 december 2026, nieuw akkoord wacht op stemming van de leden",
    fullTimeHours: 40, holidayAllowancePct: 8, yearEndBonusPct: 0,
    pension: { fund: "Pensioenfonds Vervoer", totalRatePct: 30, employeeSharePct: 33.87, franchise: 19_832, includesHoliday: true, maxSalary: 82_543, sourceUrl: "https://www.pfvervoer.nl/sites/default/files/documenten/kerncijfers-2027.pdf" },
    sourceUrl: "https://www.fnv.nl/getmedia/8722c0b0-ecb3-4b77-afa1-561a9b5bae1c/498-beroepsgoederenvervoer-over-de-weg-en-verhuur-van-mobiele-kranen-cao-01-01-2026-tm-31-12-2026-v10022026.pdf?ext=.pdf",
    note: "Daarnaast betaal je zelf een WIA-premie van 0,8% over dezelfde grondslag.",
    checkedOn: CHECKED_CAO_2027,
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
