import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "../components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "../../lib/seo";
import SpokePage from "../components/SpokePage";
import ArbeidsvoorwaardenCalculator from "./ArbeidsvoorwaardenCalculator";

export const metadata: Metadata = pageMetadata({
  path: "/arbeidsvoorwaarden",
  title: "Wat zijn je arbeidsvoorwaarden waard?",
  description: "Tel salaris, vakantiegeld, 13e maand, bonus, pensioen en extra vakantiedagen op tot je totale beloning per jaar en per uur.",
});

const how = [
  ["Alles bruto op een rij", "Salaris, vakantiegeld, 13e maand en bonus tellen we op zoals je werkgever ze betaalt: bruto, per jaar."],
  ["Pensioen van je werkgever", "Wat je werkgever aan je pensioen bijdraagt, krijg je niet nu uitbetaald. Het is wel geld dat je werkgever voor je uitgeeft, dus het telt mee."],
  ["Extra vakantiedagen", "Je hebt recht op vier keer het aantal werkdagen per week. Elke dag daarboven waarderen we tegen je bruto dagloon."],
  ["Per uur", "De totale beloning gedeeld door je contracturen per jaar. Zo vergelijk je ook banen met verschillende uren."],
] as const;

const faqs = [
  ["Wat hoort bij je totale beloning?", "Alles wat je werkgever voor je betaalt: salaris, vakantiegeld, een 13e maand of bonus, de werkgeversbijdrage aan je pensioen, budgetten voor opleiding of vitaliteit en extra vakantiedagen."],
  ["Hoeveel vakantiedagen heb ik wettelijk?", "Minimaal vier keer het aantal dagen dat je per week werkt. Bij een volledige werkweek van vijf dagen is dat 20 dagen. Alles daarboven is bovenwettelijk."],
  ["Waarom telt pensioen mee als het niet netto is?", "Omdat je werkgever het betaalt en jij er later van profiteert. Een baan met een hoger salaris maar een veel lagere pensioenbijdrage kan in totaal minder waard zijn."],
  ["Wat houd ik netto over van deze beloning?", "Dat zie je in de bruto-nettocalculator of in het totaaloverzicht. Daar rekenen we ook reiskosten en je auto mee."],
] as const;

export default function ArbeidsvoorwaardenPage() {
  return <><JsonLd data={breadcrumbJsonLd([["Arbeidsvoorwaarden", "/arbeidsvoorwaarden"]])} /><SpokePage kicker="Arbeidsvoorwaarden" title="Wat zijn je arbeidsvoorwaarden waard?"
    intro="Een baan is meer dan het maandsalaris. Tel vakantiegeld, bonus, pensioen van je werkgever, opleidingsbudget en extra vakantiedagen op tot je totale beloning."
    calculator={<ArbeidsvoorwaardenCalculator />} how={how} faqs={faqs} adPlacement="arbeidsvoorwaarden"
    extra={<div className="related-block">
      <h2>Welke afspraken neem je over uit je cao?</h2>
      <div className="method-copy">
        <p>Begin met de voltijdweek. Bij 32 contracturen werk je 80% van een 40-urige week, maar bijna 89% van een 36-urige week. Controleer of het salaris in je aanbod al naar deeltijd is omgerekend.</p>
        <p>Bekijk de rekenvoorbeelden voor <Link href="/cao/schoonmaak">schoonmaak</Link>, <Link href="/cao/beroepsgoederenvervoer">beroepsgoederenvervoer</Link> of <Link href="/cao/uitzendkrachten-abu">uitzendkrachten (ABU)</Link>. Werk je via een uitzendbureau? Vraag welke voorwaarden van de opdrachtgever al in je uurloon zitten om dubbeltelling te voorkomen.</p>
        <p>Op je loonstrook zie je meestal je eigen pensioeninhouding. Voor je totale beloning heb je juist de bijdrage van je werkgever nodig. <Link href="/vragen/pensioenpremie-per-cao">Vergelijk beide premies per cao</Link>.</p>
      </div>
    </div>}
    articles={["waarde-pensioen-en-arbeidsvoorwaarden", "banen-eerlijk-vergelijken", "minder-over-van-vakantiegeld-en-bonus"]} /></>;
}
