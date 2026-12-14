import { taxYear } from "./tax-years.ts";

export const sources = {
  box: { label: "Tarieven box 1 (Belastingdienst)", href: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/boxen_en_tarieven/box_1/box_1" },
  general: { label: "Algemene heffingskorting 2026 (Belastingdienst)", href: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/heffingskortingen/algemene_heffingskorting/tabel-algemene-heffingskorting-2026" },
  labour: { label: "Arbeidskorting 2026 (Belastingdienst)", href: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/heffingskortingen/arbeidskorting/tabel-arbeidskorting-2026" },
  car: { label: "Bijtelling 2026 (Belastingdienst)", href: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/inkomstenbelasting/veranderingen-inkomstenbelasting-2026/bijtelling-privegebruik-auto-2026" },
  km: { label: "Onbelaste kilometervergoeding (Belastingdienst)", href: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/berichten/nieuws/verhoging-onbelaste-kilometervergoeding-hoe-verwerkt-u-dit-in-de-loonaangifte" },
  iack: { label: "Inkomensafhankelijke combinatiekorting (Belastingdienst)", href: "https://www.belastingdienst.nl/iack" },
  childcare: { label: "Bedragen kinderopvangtoeslag 2026 (Rijksoverheid)", href: "https://www.rijksoverheid.nl/onderwerpen/kinderopvangtoeslag/bedragen-kinderopvangtoeslag-2026" },
  health: { label: "Zorgtoeslag (Dienst Toeslagen)", href: "https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/hoeveel-zorgtoeslag" },
  child: { label: "Kindgebonden budget (Dienst Toeslagen)", href: "https://www.belastingdienst.nl/wps/wcm/connect/nl/kindgebonden-budget/content/hoeveel-kindgebonden-budget" },
  expat: { label: "Expatregeling (Belastingdienst)", href: taxYear(2026).expatRuling.sourceUrl },
};

const tax = [sources.box, sources.general, sources.labour];
const travel = [sources.car, sources.km];

export const articleSources: Record<string, { label: string; href: string }[]> = {
  "banen-eerlijk-vergelijken": [sources.box, sources.km],
  "bruto-naar-netto": tax,
  "bruto-voor-100-euro-netto-meer": tax,
  "minder-over-van-vakantiegeld-en-bonus": tax,
  "kilometervergoeding-onbelast": [sources.km],
  "reistijd-meetellen-nieuwe-baan": [sources.km],
  "leaseauto-of-mobiliteitsbudget": travel,
  "wat-is-bijtelling": [sources.car],
  "kinderopvangtoeslag-2026": [sources.childcare],
  "kindgebonden-budget-2026": [sources.child],
  "loont-meer-uren-werken": [sources.iack, sources.childcare, sources.child, sources.health],
  "pensioenpremie-per-cao": [sources.box],
  "waarde-pensioen-en-arbeidsvoorwaarden": [sources.box],
  "30-percent-ruling-explained": [sources.expat],
  "dutch-payslip-explained": tax,
  "dutch-income-tax-rates": tax,
};
