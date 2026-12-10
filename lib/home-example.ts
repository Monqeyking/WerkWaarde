/**
 * The worked example on the home page: a job offer that pays € 400 more gross but is
 * much further away. Every figure comes from the regular model (calculateJobTotal), and
 * the link opens /totaal with exactly these inputs, so the page and the tool agree.
 */
import { createDefaultState, shareHash, updateJob, updatePersonal, type JobProfile, type NettoplaatjeState } from "./job-model.ts";
import { compareJobs, type JobComparison } from "./job-total.ts";
import { taxYear } from "./tax-years.ts";

export const HOME_EXAMPLE_JOBS = {
  current: { grossMonthly: 3800, oneWayKm: 12, oneWayMinutes: 20, officeDaysPerWeek: 3 },
  next: { grossMonthly: 4200, oneWayKm: 45, oneWayMinutes: 50, officeDaysPerWeek: 4 },
} as const;

type ExampleJob = (typeof HOME_EXAMPLE_JOBS)[keyof typeof HOME_EXAMPLE_JOBS];

/** Both jobs: own petrol car, the tax-free km allowance, no lunch costs; only commuting kilometres count. */
export function homeExampleState(): NettoplaatjeState {
  let state = createDefaultState();
  const kmRate = taxYear(state.personal.taxYear).taxFreeKmRate;
  // Only commuting kilometres, so the car costs are those of the trips to work.
  state = updatePersonal(state, { car: { ...state.personal.car, privateKmPerYear: 0 } });
  const job = (base: JobProfile, example: ExampleJob): Partial<JobProfile> => ({
    salary: { ...base.salary, grossMonthly: example.grossMonthly },
    mobility: { ...base.mobility, choice: "ownCar", reimbursementPerKm: kmRate },
    commute: { ...base.commute, oneWayKm: example.oneWayKm, oneWayMinutes: example.oneWayMinutes, officeDaysPerWeek: example.officeDaysPerWeek, lunchPerOfficeDay: 0 },
  });
  state = updateJob(state, "current", job(state.jobs.current, HOME_EXAMPLE_JOBS.current));
  state = updateJob(state, "next", job(state.jobs.next, HOME_EXAMPLE_JOBS.next));
  const filled = { salary: true, mobility: true, commute: true, benefits: true };
  return { ...state, filled: { current: { ...filled }, next: { ...filled } } };
}

export type HomeExample = {
  state: NettoplaatjeState;
  comparison: JobComparison;
  /** Car costs per km in the example: fuel plus the other per-km costs. */
  carCostPerKm: number;
  kmRate: number;
  /** Net gained per extra hour of travel (net difference / extra travel hours). */
  netPerExtraTravelHour: number;
  /** /totaal with this example filled in. */
  href: string;
};

export function homeExample(): HomeExample {
  const state = homeExampleState();
  const comparison = compareJobs(state);
  const { car } = state.personal;
  return {
    state,
    comparison,
    carCostPerKm: car.fuelConsumption * car.fuelPrice / 100 + car.otherCostPerKm,
    kmRate: state.jobs.current.mobility.reimbursementPerKm,
    netPerExtraTravelHour: comparison.netDifferenceMonthly / comparison.travelHoursDifferenceMonthly,
    href: `/totaal${shareHash(state)}`,
  };
}
