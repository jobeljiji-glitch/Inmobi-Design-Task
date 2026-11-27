import { describe, expect, it } from 'vitest'
import { canShowCard } from './caps'
import { settings } from './fixtures'
import type { CardAction, CardEvent } from './types'

const E = 'rohan-wedding'
const ev = (at: string, action: CardAction = 'shown', eventId = E): CardEvent => ({ at, eventId, card: 'ls1', action })

describe('canShowCard', () => {
  it('happy path: first wake after 6 pm shows the full card', () => {
    expect(canShowCard([], '2026-11-28T19:42', settings(), E)).toEqual({ show: true, variant: 'card' })
  })
  it('max 1 per day', () => {
    const h = [ev('2026-11-28T19:42')]
    expect(canShowCard(h, '2026-11-28T21:00', settings(), E)).toEqual({ show: false, reason: 'dailyCap' })
    expect(canShowCard(h, '2026-11-29T19:00', settings(), E).show).toBe(true)
  })
  it('max 3 per event; other events do not count', () => {
    const h = [ev('2026-11-28T19:00'), ev('2026-11-29T19:00'), ev('2026-11-30T19:00')]
    expect(canShowCard(h, '2026-12-01T19:00', settings(), E)).toEqual({ show: false, reason: 'eventCap' })
    expect(canShowCard(h, '2026-12-01T19:00', settings(), 'other').show).toBe(true)
  })
  it('quiet hours 22:00–08:00 block the card; can be turned off', () => {
    expect(canShowCard([], '2026-11-28T22:00', settings(), E)).toEqual({ show: false, reason: 'quietHours' })
    expect(canShowCard([], '2026-11-29T07:59', settings(), E)).toEqual({ show: false, reason: 'quietHours' })
    expect(canShowCard([], '2026-11-29T08:00', settings(), E).show).toBe(true)
    expect(canShowCard([], '2026-11-28T23:00', settings({ quietHours: false }), E).show).toBe(true)
  })
  it('"Not now" snoozes for 24 h', () => {
    const h = [ev('2026-11-28T19:42'), ev('2026-11-28T19:43', 'notNow')]
    expect(canShowCard(h, '2026-11-29T19:00', settings(), E)).toEqual({ show: false, reason: 'snoozed' })
    expect(canShowCard(h, '2026-11-29T19:43', settings(), E).show).toBe(true)
  })
  it('3× "Not now" uses up the event cap: no fourth card', () => {
    const h = [
      ev('2026-11-28T19:42'),
      ev('2026-11-28T19:43', 'notNow'),
      ev('2026-11-29T19:45'),
      ev('2026-11-29T19:46', 'notNow'),
      ev('2026-11-30T19:50'),
      ev('2026-11-30T19:51', 'notNow'),
    ]
    expect(canShowCard(h, '2026-12-01T20:00', settings(), E)).toEqual({ show: false, reason: 'eventCap' })
  })
  it('stopped for event: "Not for this event" in history or settings', () => {
    const h = [ev('2026-11-28T19:42', 'notForEvent')]
    expect(canShowCard(h, '2026-11-29T19:00', settings(), E)).toEqual({ show: false, reason: 'stopped' })
    expect(canShowCard([], '2026-11-29T19:00', settings({ stoppedEventIds: [E] }), E)).toEqual({ show: false, reason: 'stopped' })
  })
  it('off never shows; show me less shows the ambient chip', () => {
    expect(canShowCard([], '2026-11-28T19:42', settings({ showMode: 'off' }), E)).toEqual({ show: false, reason: 'off' })
    expect(canShowCard([], '2026-11-28T19:42', settings({ showMode: 'less' }), E)).toEqual({ show: true, variant: 'chip' })
  })
})
