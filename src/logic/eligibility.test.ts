import { describe, expect, it } from 'vitest'
import { eligibility, isEligible } from './eligibility'
import { SCENARIO_TIMES } from './scenario'
import { event, j1, settings } from './fixtures'

const LS1 = SCENARIO_TIMES.ls1
const consent = (calendar: boolean, orders: boolean, photo = true) => settings({ consent: { photo, calendar, orders } })

describe('isEligible', () => {
  it('happy path: LS1 is 7 days out and j1 arrives Wed 3 Dec', () => {
    expect(isEligible(event, LS1, settings(), j1.arrives)).toBe(true)
  })
  it('needs calendar and orders consent (photo optional)', () => {
    expect(eligibility(event, LS1, consent(false, true), j1.arrives)).toBe('notOptedIn')
    expect(eligibility(event, LS1, consent(true, false), j1.arrives)).toBe('notOptedIn')
    expect(isEligible(event, LS1, consent(true, true, false), j1.arrives)).toBe(true)
  })
  it('event must be 5–14 days away', () => {
    expect(isEligible(event, '2026-11-22T19:00', settings(), j1.arrives)).toBe(true) // 14 days
    expect(eligibility(event, '2026-11-21T19:00', settings(), j1.arrives)).toBe('tooEarly') // 15 days
    expect(isEligible(event, '2026-12-01T19:00', settings(), j1.arrives)).toBe(true) // 5 days
    expect(eligibility(event, '2026-12-02T19:00', settings(), j1.arrives)).toBe('tooLate') // 4 days
  })
  it('delivery must land by travel − 1 day (Thu 4 Dec)', () => {
    expect(isEligible(event, LS1, settings(), '2026-12-04')).toBe(true)
    expect(eligibility(event, LS1, settings(), '2026-12-05')).toBe('cannotArrive')
  })
  it('stopped for this event stays silent', () => {
    expect(eligibility(event, LS1, settings({ stoppedEventIds: ['rohan-wedding'] }), j1.arrives)).toBe('stopped')
    expect(isEligible(event, LS1, settings({ stoppedEventIds: ['other'] }), j1.arrives)).toBe(true)
  })
  it('turned off stays silent', () => {
    expect(eligibility(event, LS1, settings({ showMode: 'off' }), j1.arrives)).toBe('off')
  })
})
