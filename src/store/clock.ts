import { SCENARIO_TIMES } from '../logic/scenario'
import type { ScenarioPoint } from '../logic/types'
import look from '../data/look.json'

/** Lock-screen route number → scenario point (/lock/1 → ls1). */
export const pointForLock = (n: string | undefined): ScenarioPoint =>
  (['ls0', 'ls1', 'ls2', 'ls3'] as const)[Number(n)] ?? 'ls1'

/** Display labels for the simulated clock, from look.json. */
export const clockLabel = (p: ScenarioPoint): string => look.lockTimes[p]

export { SCENARIO_TIMES }
