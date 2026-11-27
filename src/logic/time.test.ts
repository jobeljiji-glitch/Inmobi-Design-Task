import { describe, expect, it } from 'vitest'
import { addDays, addHours, clockTime, dateOf, daysBetween, formatDay, hourOf, weekdayOf } from './time'
import { SCENARIO_TIMES } from './scenario'
import { cutoffFor } from './checkout'
import { copy } from '../data/copy'
import look from '../data/look.json'

describe('time helpers', () => {
  it('adds hours across midnight and months', () => {
    expect(addHours('2026-11-28T19:42', 24)).toBe('2026-11-29T19:42')
    expect(addHours('2026-11-29T23:30', 1)).toBe('2026-11-30T00:30')
  })
  it('counts calendar days', () => {
    expect(daysBetween('2026-11-28', '2026-12-05')).toBe(7)
    expect(daysBetween('2026-12-05', '2026-11-28')).toBe(-7)
  })
  it('adds days and reads the hour', () => {
    expect(addDays('2026-12-03', -2)).toBe('2026-12-01')
    expect(hourOf('2026-11-30T18:58')).toBe(18)
  })
})

describe('formatDay (real 2026 calendar)', () => {
  it('matches the kit: Sat 28 Nov, Mon 30 Nov, Wed 2 Dec, Fri 4 Dec, Mon 7 Dec', () => {
    expect(['2026-11-28', '2026-11-30', '2026-12-02', '2026-12-04', '2026-12-07'].map(formatDay)).toEqual([
      'Sat 28 Nov',
      'Mon 30 Nov',
      'Wed 2 Dec',
      'Fri 4 Dec',
      'Mon 7 Dec',
    ])
  })
  it('uses real weekdays, not an anchor', () => {
    expect(formatDay('2026-01-01')).toBe('Thu 1 Jan')
    expect(formatDay('2025-11-29')).toBe('Sat 29 Nov')
    expect(formatDay('2024-02-29')).toBe('Thu 29 Feb')
  })
  it('clockTime is 12-hour', () => {
    expect(clockTime('2026-11-28T19:42')).toBe('7:42')
    expect(clockTime('2026-12-07T08:15')).toBe('8:15')
    expect(clockTime('2026-12-07T00:05')).toBe('12:05')
  })
})

describe('story dates line up (look.json, scenario, copy)', () => {
  const [sangeet, wedding] = look.event.parts
  it('weekdays of the event', () => {
    expect(formatDay(sangeet.date)).toBe('Sat 5 Dec')
    expect(formatDay(wedding.date)).toBe('Sun 6 Dec')
    expect(weekdayOf(look.event.travelDate)).toBe('Fri')
    expect(formatDay(look.event.deliverBy)).toBe('Thu 3 Dec')
  })
  it('copy eyebrows and dates follow the event dates', () => {
    const [sd, sday] = [sangeet.date, formatDay(sangeet.date)]
    const range = `${sday.split(' ').slice(0, 2).join(' ')} – ${formatDay(wedding.date)}`
    expect(sd).toBe('2026-12-05')
    expect(copy.ls1.eyebrow).toBe(range.toUpperCase())
    expect(copy.a1.dates).toBe(`${range} · Nashik`)
    expect(copy.ls2.eyebrow).toBe(`SANGEET · ${sday.toUpperCase()}`)
  })
  it('lock clock labels come from the scenario times', () => {
    for (const p of ['ls1', 'ls2', 'ls3', 'ls0'] as const) {
      const t = SCENARIO_TIMES[p]
      expect(`${formatDay(dateOf(t))} · ${clockTime(t)}`).toBe(look.lockTimes[p])
    }
  })
  it('order cut-off is Tue 1 Dec 23:59 and j1 arrives Wed 2 Dec', () => {
    expect(cutoffFor(look.event.deliverBy)).toBe('2026-12-01T23:59')
    expect(formatDay(look.products[0].arrives)).toBe('Wed 2 Dec')
    expect(copy.a3.delivery).toBe(`Arrives ${formatDay(look.products[0].arrives)} · before you leave on Fri`)
  })
})
