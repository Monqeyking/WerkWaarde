import type { Metadata } from "next";
import JsonLd from "../components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "../../lib/seo";
import LegalPage from "../components/LegalPage";

export const metadata: Metadata = pageMetadata({
  path: "/uitleg",
  title: "Hoe werkt Nettoplaatje?",
  description: "Lees hoe Nettoplaatje salaris, mobiliteit, reistijd en werkgerelateerde kosten vergelijkt.",
});

const faqs = [
  ["Is Nettoplaatje financieel advies?", "Nee. De uitkomsten zijn indicaties op basis van de ingevulde gegevens. Je eigen loonstrook, pensioenregeling, cao en persoonlijke omstandigheden kunnen tot andere bedragen leiden."],
  ["Welke keuzes kan ik vergelijken?", "Je kunt een leaseauto, een uitbetaald mobiliteitsbudget en een eigen auto met kilometervergoeding naast elkaar zetten. In de tweede calculator vergelijk je een huidige en een nieuwe werksituatie."],
  ["Hoe wordt het netto loon berekend?", "We rekenen vanuit het bruto maandsalaris, vakantiegeld en de ingevulde pensioenbijdrage naar een indicatie van de loonheffing. De berekening gebruikt het gekozen belastingjaar."],
  ["Welke autokosten zijn meegenomen?", "Brandstof of laden, variabele autokosten, kilometervergoeding en optioneel afschrijving of een reserve. Parkeren en tol worden niet automatisch meegenomen omdat die sterk per situatie verschillen."],
  ["Waarom kan mijn loonstrook afwijken?", "Werkelijke loonheffing hangt onder meer af van heffingskortingen, pensioenregels, bijtelling, cao-afspraken en andere inhoudingen. Nettoplaatje geeft daarom een vergelijkingsbeeld en geen exacte loonstrook."],
  ["Rekenen jullie toeslagen mee?", "In het totaaloverzicht en op de pagina Deeltijd of voltijd kun je kinderopvangtoeslag, kindgebonden budget en zorgtoeslag laten meerekenen. Daarvoor vul je je huishouden in: partner, kinderen en opvang. Huurtoeslag rekenen we niet uit. In de andere calculators tellen toeslagen niet mee."],
  ["Worden mijn gegevens opgeslagen?", "De calculators verwerken je invoer in je browser. In deze versie is geen account nodig en slaat Nettoplaatje de ingevulde bedragen niet op een eigen server op."],
] as const;

export default function ExplanationPage() {
  return <><JsonLd data={breadcrumbJsonLd([["Uitleg", "/uitleg"]])} /><LegalPage adPlacement="uitleg" eyebrow="Transparant rekenen" title="Hoe werkt Nettoplaatje?" intro="Nettoplaatje maakt de waarde van een baan en mobiliteitskeuze inzichtelijk. Hieronder leggen we uit welke stappen en aannames de calculators gebruiken.">
    <h2>1. Bruto naar netto</h2>
    <p>We starten met het bruto maandsalaris en het vakantiegeld. De werknemersbijdrage voor pensioen verlaagt in deze indicatie het belastbare loon. Daarna berekenen we een geschatte loonheffing voor het gekozen belastingjaar. De werkgeversbijdrage pensioen tonen we apart als onderdeel van de arbeidsvoorwaarden.</p>

    <h2>2. Mobiliteitskeuze</h2>
    <p>Bij een leaseauto berekenen we de fiscale bijtelling en de eigen bijdrage. Bij een mobiliteitsbudget halen we eerst de onbelaste kilometervergoeding af en belasten we het resterende budget indicatief. Bij een eigen auto vergelijken we de kilometervergoeding met de brandstof- of laadkosten en de ingevulde overige autokosten.</p>

    <h2>3. Werkpatroon</h2>
    <p>De werkpatroon-calculator vergelijkt de oude en nieuwe situatie per maand en per jaar. Reistijd, kilometers, brandstof of laden, parkeren, lunch, kinderopvang en overige ingevulde werkgerelateerde kosten worden afzonderlijk getoond.</p>

    <h2>4. Deeltijd en toeslagen</h2>
    <p>De calculator Deeltijd of voltijd rekent met je huidige uurloon. Salaris, vakantiegeld, bonus en pensioenpremie schalen mee met je uren. In de meeste pensioenregelingen gelden de franchise en het maximum pensioengevende salaris voor een volle werkweek. Werk je in deeltijd, dan schalen we die mee met je deeltijdfactor: je uren gedeeld door voltijd. Kantoordagen dalen als je minder werkdagen hebt, en opvangdagen gaan mee met je werkdagen als je dat aanvinkt.</p>
    <p>Zet je toeslagen aan, dan berekenen we het toetsingsinkomen van je huishouden. Dat is je belastbare loon uit deze baan, inclusief de bijtelling van een leaseauto en min je eigen pensioenpremie, plus het inkomen van je partner, min de aftrekposten die je invult. Daarop rekenen we kinderopvangtoeslag (met de tabel en maximum uurprijzen van het jaar), kindgebonden budget en zorgtoeslag. Heb je een kind onder de 12, dan rekenen we ook de inkomensafhankelijke combinatiekorting mee. Die krijgt de partner die het minst verdient, of jij als je geen toeslagpartner hebt: in 2026 11,45% van je inkomen uit werk boven € 6.239, tot € 3.032 per jaar, en nooit meer dan de belasting die je na de andere heffingskortingen nog betaalt. Die korting krijg je via je aangifte of voorlopige aanslag. Het inkomen van je partner blijft in elk scenario gelijk, zodat je ziet wat deze baan aan je huishouden toevoegt. In het totaaloverzicht rekenen we de toeslagen per baan uit. Zo zie je of een hoger salaris of een leaseauto in de nieuwe baan je toeslag kost.</p>

    <h2>Belangrijkste aannames</h2>
    <p>De berekening gebruikt de tarieven en uitgangspunten die in de calculator worden vermeld. Voor 2026 is de maximale gerichte vrijstelling voor een kilometervergoeding verhoogd van €0,23 naar €0,25 per kilometer, met terugwerkende kracht vanaf 1 januari. Je vult de feitelijke vergoeding zelf in; wat je werkgever betaalt kan lager zijn. Parkeren en tol zijn niet standaard opgenomen. Bij een elektrische auto gebruiken we het ingevulde verbruik en de ingevulde energieprijs. Controleer belangrijke beslissingen altijd met je werkgever, loonstrook of belastingadviseur.</p>

    <h2>Voorbeeld: vergoeding en kosten van een eigen auto</h2>
    <p>Stel dat je per jaar 15.000 zakelijke kilometers rijdt en je werkgever €0,25 per kilometer vergoedt. Dat is €3.750 per jaar, gemiddeld €312,50 per maand. Met 10.000 privé-kilometers erbij, een benzineverbruik van 7,5 liter per 100 kilometer en een benzineprijs van €2 per liter, komt brandstof in dit voorbeeld uit op €312,50 per maand. Bij €0,15 overige autokosten per kilometer komt daar nog €312,50 per maand bij. De calculator toont dan €625 aan autokosten tegenover €312,50 vergoeding: een indicatief saldo van −€312,50 per maand, vóór eventuele afschrijving, parkeren en tol.</p>
    <p>Het voorbeeld laat zien waarom zakelijke kilometers en totale autokosten los van elkaar staan. De kilometervergoeding wordt niet automatisch gezien als volledige dekking van brandstof, onderhoud, verzekering, belasting en waardeverlies. Pas de invoer aan: vooral het privégebruik, energieverbruik en de overige kosten kunnen de vergelijking sterk veranderen.</p>

    <h2>Voorbeeld: drie extra kantoordagen</h2>
    <p>Wie van één naar vier kantoordagen per week gaat en 46 werkweken per jaar invult, krijgt 138 extra kantoordagen per jaar. Bij 25 kilometer enkele reis betekent dat 6.900 extra retourkilometers per jaar, gemiddeld 575 per maand. Een reistijd van 45 minuten enkele reis komt neer op ongeveer 17 uur extra reistijd per gemiddelde maand. De werkpatroon-calculator zet die reistijd apart van geldkosten, zodat je zelf kunt bepalen of je die tijd een waarde wilt geven.</p>

    <h2>Wat de uitkomst niet meeneemt</h2>
    <p>Een loonstrook kan afwijken door persoonlijke heffingskortingen, pensioenafspraken, cao-regels of andere inhoudingen. Toeslagen tellen alleen mee in het totaaloverzicht en de deeltijdcalculator, als je ze aanzet. Ook daar zijn ze een indicatie: we rekenen met een heel jaar, zonder box 3-inkomen en zonder huurtoeslag. Dienst Toeslagen stelt het echte bedrag vast. De mobiliteitsvergelijking is geen volledige begroting: bijvoorbeeld financiering, afschrijving tenzij je die aanvinkt, kosten boven je ingevoerde overige autokosten, parkeren en tol kunnen ontbreken. De werkpatroonvergelijking rekent alleen de bedragen mee die je invult en vergelijkt de twee situaties; het is geen voorspelling van je daadwerkelijke netto inkomen.</p>

    <h2>Veelgestelde vragen</h2>
    <div className="faq-list">{faqs.map(([question, answer]) => <details className="faq-item" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>

    <h2>Bronnen</h2>
    <p>De calculator verwijst bij fiscale uitgangspunten naar de <a href="https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/boxen_en_tarieven/box_1/box_1" target="_blank" rel="noreferrer">Belastingdienst</a>, de informatie over <a href="https://centraalaanspreekpuntpensioenen.belastingdienst.nl/publicaties/overzicht-aow-inbouwbedragen-en-aow-franchises/" target="_blank" rel="noreferrer">AOW-franchises</a>, de regels voor <a href="https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/inkomstenbelasting/veranderingen-inkomstenbelasting-2026/bijtelling-privegebruik-auto-2026" target="_blank" rel="noreferrer">bijtelling in 2026</a> de <a href="https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/berichten/nieuws/verhoging-onbelaste-kilometervergoeding-hoe-verwerkt-u-dit-in-de-loonaangifte" target="_blank" rel="noreferrer">verhoging van de kilometervergoeding in 2026</a>, de <a href="https://www.rijksoverheid.nl/onderwerpen/kinderopvangtoeslag/bedragen-kinderopvangtoeslag-2026" target="_blank" rel="noreferrer">bedragen kinderopvangtoeslag 2026</a>, de <a href="https://www.belastingdienst.nl/wps/wcm/connect/nl/zorgtoeslag/content/hoeveel-zorgtoeslag" target="_blank" rel="noreferrer">zorgtoeslag</a> en het <a href="https://www.belastingdienst.nl/wps/wcm/connect/nl/kindgebonden-budget/content/hoeveel-kindgebonden-budget" target="_blank" rel="noreferrer">kindgebonden budget</a>. Deze pagina is gecontroleerd op 6 oktober 2026, de toeslagen op 18 november 2026.</p>
  </LegalPage></>;
}
