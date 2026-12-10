import Link from "next/link";
import { euro } from "../lib/amounts";
import { decimal, moneyCents, signedMoney, signedMoneyCents, signedDecimal } from "../lib/format";
import { HOME_EXAMPLE_JOBS, homeExample } from "../lib/home-example";
import styles from "./components/DataTable.module.css";

const km = (value: number) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 }).format(Math.round(value));

/** Home page: one job offer worked out in full, with the same model as /totaal. */
export default function HomeExample() {
  const e = homeExample();
  const { current: now, next: offer } = e.comparison;
  const a = HOME_EXAMPLE_JOBS.current;
  const b = HOME_EXAMPLE_JOBS.next;
  const year = e.state.personal.taxYear;
  const { car, workWeeksPerYear } = e.state.personal;
  const grossExtra = b.grossMonthly - a.grossMonthly;
  const netExtra = offer.income.netPayMonthly - now.income.netPayMonthly;
  const carExtra = now.mobility.netMonthly - offer.mobility.netMonthly;

  const rows: Array<[label: string, now: string, offer: string, diff: string, total?: boolean]> = [
    ["Bruto per maand", euro(a.grossMonthly), euro(b.grossMonthly), signedMoney(grossExtra)],
    ["Netto loon per maand, met vakantiegeld", euro(now.income.netPayMonthly), euro(offer.income.netPayMonthly), signedMoney(netExtra)],
    ["Woon-werkkilometers per maand", km(now.commute.kmPerMonth), km(offer.commute.kmPerMonth), `+${km(offer.commute.kmPerMonth - now.commute.kmPerMonth)}`],
    ["Reiskostenvergoeding min autokosten", signedMoney(now.mobility.netMonthly), signedMoney(offer.mobility.netMonthly), signedMoney(-carExtra)],
    ["Netto over per maand", euro(now.netAfterCostsMonthly), euro(offer.netAfterCostsMonthly), signedMoney(e.comparison.netDifferenceMonthly), true],
    ["Reistijd per maand", `${decimal(now.commute.travelHoursPerMonth)} uur`, `${decimal(offer.commute.travelHoursPerMonth)} uur`, `${signedDecimal(e.comparison.travelHoursDifferenceMonthly)} uur`],
    ["Netto per uur, reistijd meegeteld", moneyCents(now.netPerHourInclTravel), moneyCents(offer.netPerHourInclTravel), signedMoneyCents(e.comparison.netPerHourDifference)],
  ];

  return <section className="how-section shell total-content">
    <div className="section-heading"><div><span className="section-kicker">Rekenvoorbeeld</span><h2>{euro(grossExtra)} bruto meer, maar verder weg: wat levert het op?</h2></div></div>
    <div className="method-copy">
      <p>Je verdient nu {euro(a.grossMonthly)} bruto per maand en gaat {a.officeDaysPerWeek} dagen per week naar kantoor, {a.oneWayKm} km van huis ({a.oneWayMinutes} minuten). Een andere werkgever biedt {euro(b.grossMonthly)}, maar dat kantoor ligt op {b.oneWayKm} km ({b.oneWayMinutes} minuten) en daar verwachten ze je {b.officeDaysPerWeek} dagen per week. Beide banen zijn 40 uur met 8% vakantiegeld en zonder pensioeninhouding. Je rijdt met je eigen benzineauto en krijgt {moneyCents(e.kmRate)} per kilometer, het onbelaste maximum in {year}.</p>
      <div className={styles.wrap}>
        <table className={styles.table}>
          <thead><tr><th scope="col">Per maand</th><th scope="col">Nu</th><th scope="col">Aanbod</th><th scope="col">Verschil</th></tr></thead>
          <tbody>{rows.map(([label, x, y, diff, total]) => <tr key={label} className={total ? styles.total : undefined}><td>{label}</td><td>{x}</td><td>{y}</td><td>{diff}</td></tr>)}</tbody>
        </table>
      </div>
      <p>Van de {euro(grossExtra)} bruto extra blijft {euro(netExtra)} netto loon over: over je opslag betaal je je marginale tarief, en ook je vakantiegeld gaat omhoog. De reiskostenvergoeding dekt je auto niet helemaal. Bij {decimal(car.fuelConsumption)} liter per 100 km, {moneyCents(car.fuelPrice)} per liter en {moneyCents(car.otherCostPerKm)} per km aan onderhoud, banden, verzekering en wegenbelasting kost een kilometer je {moneyCents(e.carCostPerKm)}. Door de extra kilometers houd je daardoor {euro(carExtra)} per maand minder over.</p>
      <p>Onder de streep houd je <strong>{euro(e.comparison.netDifferenceMonthly)} per maand meer</strong> over. Daar staat {decimal(e.comparison.travelHoursDifferenceMonthly)} uur extra reistijd per maand tegenover, bij {workWeeksPerYear} werkweken per jaar. Elk extra uur in de auto levert je zo {moneyCents(e.netPerExtraTravelHour)} netto op, en tel je werk en reistijd samen, dan houd je per uur minder over dan nu. Of het aanbod de moeite waard is, hangt dus af van wat jouw reistijd je waard is. Een dag thuiswerken of een hogere reiskostenvergoeding kan het verschil maken.</p>
      <p><Link className={styles.cta} href={e.href}>Open dit voorbeeld in de vergelijker en verander zelf de bedragen →</Link></p>
    </div>
  </section>;
}
