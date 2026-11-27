import type { Instant, ScenarioPoint } from './types'

/** Simulated clock: the only "now" the prototype knows. */
export const SCENARIO_TIMES: Record<ScenarioPoint, Instant> = {
  ls1: '2026-11-29T19:42',
  ls2: '2026-12-01T18:58',
  ls3: '2026-12-06T17:00',
  ls0: '2026-12-08T08:15',
}

/** Orders take 2 days ("arrives Wed if you order today" on Mon), so the last order day is deliverBy − 2. */
export const TRANSIT_DAYS = 2

/** New price for the "price changed" edge (copy a3.price-changed). */
export const CHANGED_PRICE = 1759
