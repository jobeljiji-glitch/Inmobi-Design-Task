import { SCENARIO_TIMES } from '../logic/scenario'
import { clockTime, dateOf, formatDay } from '../logic/time'
import type { ScenarioPoint } from '../logic/types'

/** Lock-screen route number → scenario point (/lock/1 → ls1). */
export const pointForLock = (n: string | undefined): ScenarioPoint =>
  (['ls0', 'ls1', 'ls2', 'ls3'] as const)[Number(n)] ?? 'ls1'

/**
 * Display label for the simulated clock, from the scenario instant and real calendar weekdays
 * ("Sat 28 Nov · 7:42"). time.test.ts checks it equals look.json lockTimes.
 */
export const clockLabel = (p: ScenarioPoint): string => {
  const t = SCENARIO_TIMES[p]
  return `${formatDay(dateOf(t))} · ${clockTime(t)}`
}

export { SCENARIO_TIMES }

/** "Sat 28 Nov · 7:42" → { date: "Sat, 28 Nov", time: "7:42" } for the lock clock. */
export const lockClockParts = (p: ScenarioPoint) => {
  const [d, time] = clockLabel(p).split(' · ')
  const [wd, ...rest] = d.split(' ')
  return { date: `${wd}, ${rest.join(' ')}`, time }
}
