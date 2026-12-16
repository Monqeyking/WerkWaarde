/**
 * Tax parameters per year. Everything year-specific lives here, so adding a
 * year means adding one object.
 *
 * A year with `published: false` is calculated and tested, but not offered in
 * the interface until the official figures are final.
 */

export type Bracket = { limit: number; rate: number };
/** Piecewise-linear credit: from `from` the credit is `base + rate × (income − from)`. */
export type CreditSegment = { from: number; base: number; rate: number };

export type TaxYearParams = {
  year: number;
  /** Shown in the year selector; false hides the year until the figures are final. */
  published: boolean;
  /** Where the figures come from, shown in the interface for unpublished or provisional years. */
  source: string;
  /** What is still estimated in a published year; shown next to the year when set. */
  pending?: string;
  brackets: Bracket[];
  bracketsAow: Bracket[];
  generalCredit: { max: number; maxAow: number; phaseOutFrom: number; phaseOutRate: number; phaseOutRateAow: number };
  employmentCredit: CreditSegment[];
  employmentCreditAow: CreditSegment[];
  /** Highest annual salary on which pension may be accrued. */
  maxPensionableSalary: number;
  bijtelling: { standardRate: number; electricRate: number; electricCap: number };
  /** Maximum tax-free reimbursement per business km. */
  taxFreeKmRate: number;
  /**
   * Inkomensafhankelijke combinatiekorting: `rate` of the labour income above `threshold`,
   * up to `max`. For a parent with a child under 12 who is single or earns less than the partner.
   */
  combinationCredit: { threshold: number; rate: number; max: number; rateAow: number; maxAow: number };
  /**
   * Expatregeling (30%-regeling): the employer may pay `rate` of the wage including the
   * allowance tax-free, as long as the wage without it stays above `salaryNorm` (the lower
   * `salaryNormYoungMaster` for employees under 30 with a master's degree), and at most
   * `rate` × `wntNorm` per full year.
   */
  expatRuling: { rate: number; salaryNorm: number; salaryNormYoungMaster: number; wntNorm: number; sourceUrl: string };
  allowances: AllowanceParams;
  /**
   * Wettelijk minimumuurloon for 21 and older, gross, in the order it applies during the
   * year; the last entry is the current one. There is no fixed monthly minimum wage.
   */
  minimumWage: { periods: ReadonlyArray<{ from: string; hourly: number }>; sourceUrl: string };
};

const EXPAT_SOURCE = "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/internationaal/personeel/u_bent_niet_in_nederland_gevestigd_loonheffingen_inhouden/als_u_loonheffingen_gaat_inhouden/extraterritoriale_kosten_en_de_30procentregeling/inhoud_van_de_regeling/inhoud_van_de_regeling";

export type ChildcareType = "dagopvang" | "bso" | "gastouder";

/** Toeslagen: zorgtoeslag, kindgebonden budget and kinderopvangtoeslag. Huurtoeslag is not calculated. */
export type AllowanceParams = {
  /** Wealth above which there is no zorgtoeslag or kindgebonden budget (kinderopvangtoeslag has no wealth test). */
  assetLimit: { single: number; partner: number };
  zorgtoeslag: {
    /** Annual standard premium per adult. */
    standardPremium: number;
    /** Drempelinkomen: the minimum wage on which the norm premium is based. */
    thresholdIncome: number;
    /** Normpercentage over the drempelinkomen. */
    normRateSingle: number;
    normRatePartner: number;
    /** Afbouwpercentage over the toetsingsinkomen above the drempelinkomen. */
    phaseOutRate: number;
  };
  kindgebondenBudget: {
    perChild: number;
    /** Extra per child of 12 to 15 years old. */
    age12: number;
    /** Extra per child of 16 or 17 years old. */
    age16: number;
    /** Alleenstaande-ouderkop. */
    singleParent: number;
    thresholdSingle: number;
    thresholdPartner: number;
    phaseOutRate: number;
  };
  kinderopvangtoeslag: {
    maxHourlyPrice: Record<ChildcareType, number>;
    maxHoursPerMonth: number;
    /** Rows sorted by `from`: percentage for the child with the most hours, and for every other child. */
    table: ReadonlyArray<readonly [from: number, firstChildPct: number, otherChildPct: number]>;
  };
};

/** Rijksoverheid, "Bedragen kinderopvangtoeslag 2026". Below € 56.413 everyone gets 96%. */
const KOT_TABLE_2026: AllowanceParams["kinderopvangtoeslag"]["table"] = [
  [0, 96, 96], [56_413, 95.5, 95.6], [58_185, 94.8, 95.6], [59_958, 93.9, 95.6], [61_896, 92.4, 95.6],
  [65_696, 91.6, 95.2], [69_493, 90.5, 94.6], [73_293, 88.2, 94.2], [77_095, 85.9, 93.9], [80_892, 83.7, 93.2],
  [84_694, 81.2, 92.7], [88_492, 78.9, 92.2], [92_292, 76.7, 91.5], [96_092, 74.3, 90.9], [99_890, 72.1, 90.5],
  [103_695, 69.6, 90.2], [107_493, 67.3, 89.5], [111_291, 65.1, 89.1], [115_091, 62.7, 88.6], [118_964, 60.6, 87.9],
  [122_858, 58.5, 87.4], [126_748, 56.4, 87.0], [130_639, 54.2, 86.7], [134_528, 52.3, 86.0], [138_421, 50.4, 85.4],
  [142_313, 48.5, 85.0], [146_206, 46.5, 84.4], [150_093, 44.5, 84.0], [153_983, 42.5, 83.3], [157_878, 40.5, 82.7],
  [161_767, 38.5, 81.7], [165_658, 36.5, 81.4], [169_548, 36.5, 80.6], [173_441, 36.5, 79.7], [177_336, 36.5, 79.1],
  [181_224, 36.5, 78.2], [185_115, 36.5, 77.7], [189_003, 36.5, 76.9], [192_897, 36.5, 76.2], [196_790, 36.5, 75.5],
  [200_682, 36.5, 74.5], [204_572, 36.5, 74.0], [208_459, 36.5, 73.3], [212_354, 36.5, 72.5], [216_243, 36.5, 71.8],
  [220_135, 36.5, 71.2], [224_027, 36.5, 70.4], [227_916, 36.5, 69.6], [231_808, 36.5, 69.1], [235_698, 36.5, 68.2],
];

const ALLOWANCES_2026: AllowanceParams = {
  assetLimit: { single: 146_011, partner: 184_633 },
  // Norm percentages: Staatscourant 2025, 42977. Standard premium and drempelinkomen reproduce
  // the Belastingdienst table (maximum € 129 / € 246 per month).
  zorgtoeslag: { standardPremium: 2_119, thresholdIncome: 29_736, normRateSingle: 0.01912, normRatePartner: 0.04289, phaseOutRate: 0.1373 },
  kindgebondenBudget: {
    perChild: 2_580, age12: 724, age16: 964, singleParent: 3_416,
    thresholdSingle: 29_736, thresholdPartner: 39_141, phaseOutRate: 0.076,
  },
  kinderopvangtoeslag: {
    maxHourlyPrice: { dagopvang: 11.23, bso: 9.98, gastouder: 8.49 },
    maxHoursPerMonth: 230,
    table: KOT_TABLE_2026,
  },
};

/**
 * Staatsblad 2026, 391 (Besluit kinderopvangtoeslag, Bijlage I, loonpeil 2027). Below € 71.904
 * everyone gets 96%; the vaste voet for the first child rises to 39.1%.
 */
const KOT_TABLE_2027: AllowanceParams["kinderopvangtoeslag"]["table"] = [
  [0, 96, 96], [71_904, 95.6, 96.0], [75_836, 93.3, 95.7], [79_770, 91.0, 95.4], [83_699, 88.8, 94.7],
  [87_633, 86.3, 94.2], [91_563, 84.0, 93.7], [95_494, 81.8, 93.0], [99_426, 79.4, 92.4], [103_356, 77.2, 92.0],
  [107_293, 74.7, 91.7], [111_223, 72.4, 91.0], [115_153, 70.2, 90.6], [119_085, 67.8, 90.1], [123_092, 65.7, 89.4],
  [127_121, 63.6, 88.9], [131_146, 61.5, 88.5], [135_172, 59.3, 88.2], [139_196, 57.4, 87.5], [143_224, 55.5, 86.9],
  [147_251, 53.6, 86.5], [151_279, 51.6, 85.9], [155_301, 49.6, 85.5], [159_326, 47.6, 84.8], [163_356, 45.6, 84.2],
  [167_380, 43.6, 83.2], [171_406, 41.6, 82.9], [175_431, 39.6, 82.1], [179_459, 39.1, 81.2], [183_490, 39.1, 80.6],
  [187_512, 39.1, 79.7], [191_538, 39.1, 79.2], [195_561, 39.1, 78.4], [199_590, 39.1, 77.7], [203_619, 39.1, 77.0],
  [207_646, 39.1, 76.0], [211_671, 39.1, 75.5], [215_692, 39.1, 74.8], [219_723, 39.1, 74.0], [223_747, 39.1, 73.3],
  [227_774, 39.1, 72.7], [231_801, 39.1, 71.9], [235_825, 39.1, 71.1], [239_852, 39.1, 70.6], [243_877, 39.1, 69.7],
];

/** Drempelinkomen 2027, derived from the minimum wage; it gives the € 140 maximum zorgtoeslag the cabinet names. */
const THRESHOLD_INCOME_2027 = 30_910;

/** Checked 16 December 2026. Everything is final except the kindgebonden budget amounts. */
const ALLOWANCES_2027: AllowanceParams = {
  // Belastingdienst, "Lagere vermogensgrenzen zorgtoeslag en kindgebonden budget vanaf 1 januari 2027".
  assetLimit: { single: 119_122, partner: 158_748 },
  // Standard premium: Staatscourant 2026, 41699. Norm and phase-out rates: Wet op de zorgtoeslag,
  // art. 2 (version 1 January 2027). The drempelinkomen is not yet on an official page.
  zorgtoeslag: { standardPremium: 2_286, thresholdIncome: THRESHOLD_INCOME_2027, normRateSingle: 0.0193, normRatePartner: 0.04307, phaseOutRate: 0.1376 },
  kindgebondenBudget: {
    // ESTIMATED: 2026 amounts; the indexed 2027 amounts are not yet published (checked
    // 16 December 2026). Bill 36923 (steeper phase-out from € 57.950) is still in the Tweede
    // Kamer, so it does not apply on 1 January 2027.
    perChild: 2_580, age12: 724, age16: 964, singleParent: 3_416,
    // Wet op het kindgebonden budget, art. 2 (version 1 January 2027): phase-out 8.05%, partners
    // from the drempelinkomen plus € 9.405.
    thresholdSingle: THRESHOLD_INCOME_2027, thresholdPartner: THRESHOLD_INCOME_2027 + 9_405, phaseOutRate: 0.0805,
  },
  kinderopvangtoeslag: {
    // Belastingdienst (Forum Fiscaal Dienstverleners, November 2026).
    maxHourlyPrice: { dagopvang: 11.60, bso: 10.31, gastouder: 8.77 },
    maxHoursPerMonth: 230,
    table: KOT_TABLE_2027,
  },
};

const TOP_RATE = 0.495;

const TAX_2026: TaxYearParams = {
  year: 2026,
  published: true,
  source: "Belastingdienst, tarieven en heffingskortingen 2026",
  brackets: [
    { limit: 38_883, rate: 0.3575 },
    { limit: 78_426, rate: 0.3756 },
    { limit: Number.POSITIVE_INFINITY, rate: TOP_RATE },
  ],
  bracketsAow: [
    { limit: 38_883, rate: 0.1785 },
    { limit: 78_426, rate: 0.3756 },
    { limit: Number.POSITIVE_INFINITY, rate: TOP_RATE },
  ],
  generalCredit: { max: 3_115, maxAow: 1_556, phaseOutFrom: 29_736, phaseOutRate: 0.06398, phaseOutRateAow: 0.03195 },
  employmentCredit: [
    { from: 0, base: 0, rate: 0.08324 },
    { from: 11_965, base: 996, rate: 0.31009 },
    { from: 25_845, base: 5_300, rate: 0.0195 },
    { from: 45_592, base: 5_685, rate: -0.0651 },
  ],
  employmentCreditAow: [
    { from: 0, base: 0, rate: 0.04156 },
    { from: 11_965, base: 498, rate: 0.15483 },
    { from: 25_845, base: 2_647, rate: 0.00974 },
    { from: 45_592, base: 2_840, rate: -0.0325 },
  ],
  maxPensionableSalary: 137_800,
  bijtelling: { standardRate: 0.22, electricRate: 0.18, electricCap: 30_000 },
  taxFreeKmRate: 0.25,
  // Rijksoverheid: maximum € 3.032 at € 32.720; Belastingdienst: threshold € 6.239.
  combinationCredit: { threshold: 6_239, rate: 0.1145, max: 3_032, rateAow: 0.0572, maxAow: 1_513 },
  // Belastingdienst, checked 20 November 2026: 30%, norm € 48.013 (under 30 with master € 36.497),
  // maximum € 78.600 = 30% of the WNT-norm € 262.000.
  expatRuling: { rate: 0.30, salaryNorm: 48_013, salaryNormYoungMaster: 36_497, wntNorm: 262_000, sourceUrl: EXPAT_SOURCE },
  allowances: ALLOWANCES_2026,
  // Rijksoverheid, checked 24 November 2026.
  minimumWage: {
    periods: [{ from: "2026-01-01", hourly: 14.71 }, { from: "2026-07-01", hourly: 14.99 }],
    sourceUrl: "https://www.rijksoverheid.nl/onderwerpen/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2026",
  },
};

/**
 * 2027: Belastingplan 2027, adopted by the Eerste Kamer on 15 December 2026.
 *
 * Checked 16 December 2026 against the Belastingdienst:
 * - "Tarieven, bedragen en percentages loonheffingen vanaf 1 januari 2027", bijlage bij de
 *   Nieuwsbrief Loonheffingen 2027, uitgave 1 (10 December 2026): tables 1, 2a/2b, 12 and 13;
 * - Fiscale informatie 2027, section 21 Heffingskortingen (inkomensafhankelijke combinatiekorting).
 * The arbeidskorting base at € 26.865 is € 5.400 (€ 1.029 + 30,297% × € 14.427, as in the
 * loonheffingen table); the fisin page prints € 5.500, which does not connect.
 */
const TAX_2027: TaxYearParams = {
  year: 2027,
  published: true,
  source: "Belastingdienst, tarieven en heffingskortingen 2027 (Belastingplan 2027, aangenomen op 15 december 2026)",
  pending: "Het kindgebonden budget 2027 rekent nog met de bedragen van 2026, met de nieuwe afbouw van 8,05%: de geïndexeerde bedragen zijn nog niet gepubliceerd",
  brackets: [
    { limit: 39_337, rate: 0.3584 },
    { limit: 80_819, rate: 0.3802 },
    { limit: Number.POSITIVE_INFINITY, rate: TOP_RATE },
  ],
  // AOW age, born in 1946 or later.
  bracketsAow: [
    { limit: 39_337, rate: 0.1794 },
    { limit: 80_819, rate: 0.3802 },
    { limit: Number.POSITIVE_INFINITY, rate: TOP_RATE },
  ],
  generalCredit: { max: 3_164, maxAow: 1_585, phaseOutFrom: 30_910, phaseOutRate: 0.0634, phaseOutRateAow: 0.03174 },
  employmentCredit: [
    { from: 0, base: 0, rate: 0.08273 },
    { from: 12_438, base: 1_029, rate: 0.30297 },
    { from: 26_865, base: 5_400, rate: 0.01869 },
    { from: 47_784, base: 5_791, rate: -0.0651 },
  ],
  employmentCreditAow: [
    { from: 0, base: 0, rate: 0.04142 },
    { from: 12_438, base: 516, rate: 0.15165 },
    { from: 26_865, base: 2_705, rate: 0.00935 },
    { from: 47_784, base: 2_900, rate: -0.03259 },
  ],
  maxPensionableSalary: 137_800,
  // 22%; emission-free cars first registered in 2027 get a 2% discount up to the € 30.000 cap.
  bijtelling: { standardRate: 0.22, electricRate: 0.20, electricCap: 30_000 },
  taxFreeKmRate: 0.25,
  combinationCredit: { threshold: 6_336, rate: 0.1145, max: 2_927, rateAow: 0.05732, maxAow: 1_465 },
  // 27% from 2027 with the new salary norms; WNT-norm € 273.000. Employees who already had the
  // ruling before 2024 keep 30% under overgangsrecht (norms € 49.262 and € 37.446), not modelled here.
  expatRuling: { rate: 0.27, salaryNorm: 53_887, salaryNormYoungMaster: 40_961, wntNorm: 273_000, sourceUrl: EXPAT_SOURCE },
  allowances: ALLOWANCES_2027,
  // Rijksoverheid, checked 24 November 2026 (final, not estimated).
  minimumWage: {
    periods: [{ from: "2027-01-01", hourly: 15.29 }],
    sourceUrl: "https://www.rijksoverheid.nl/onderwerpen/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2027",
  },
};

export const TAX_YEARS: readonly TaxYearParams[] = [TAX_2026, TAX_2027];
export const DEFAULT_TAX_YEAR = 2026;

/** Show unpublished years too, for checking provisional figures before they go live. */
const previewUnpublished = process.env.NEXT_PUBLIC_PREVIEW_TAX_YEARS === "1";

/** Years the user can choose in the interface. */
export function selectableTaxYears(): number[] {
  return TAX_YEARS.filter((params) => params.published || previewUnpublished).map((params) => params.year);
}

/** Parameters for a year; unknown years fall back to the default year. */
export function taxYear(year: number | undefined): TaxYearParams {
  return TAX_YEARS.find((params) => params.year === year) ?? TAX_YEARS.find((params) => params.year === DEFAULT_TAX_YEAR)!;
}

const percentText = (rate: number) => `${(rate * 100).toLocaleString("nl-NL", { maximumFractionDigits: 2 })}%`;
const euroText = (amount: number) => `€ ${amount.toLocaleString("nl-NL", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** "€ 0,25": the tax-free km maximum of a year, for hints and labels. */
export function kmLimitText(year: number) {
  return euroText(taxYear(year).taxFreeKmRate);
}

/** "18% tot € 30.000, 22% over de rest": electric car bijtelling of a year. */
export function electricBijtellingText(year: number) {
  const { electricRate, electricCap, standardRate } = taxYear(year).bijtelling;
  return `${percentText(electricRate)} tot ${euroText(electricCap)}, ${percentText(standardRate)} over de rest`;
}

/** "22%": standard bijtelling of a year. */
export function standardBijtellingText(year: number) {
  return percentText(taxYear(year).bijtelling.standardRate);
}

/** Value of a piecewise-linear credit at an income, never below zero. */
export function creditAt(segments: readonly CreditSegment[], income: number): number {
  let active = segments[0];
  for (const segment of segments) if (income >= segment.from) active = segment;
  return Math.max(0, active.base + active.rate * (income - active.from));
}
