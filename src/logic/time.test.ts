import { describe, expect, it } from 'vitest'
import { addDays, addHours, daysBetween, formatDay, hourOf } from './time'

describe('time helpers', () => {
  it('adds hours across midnight and months', () => {
    expect(addHours('2026-11-29T19:42', 24)).toBe('2026-11-30T19:42')
    expect(addHours('2026-11-30T23:30', 1)).toBe('2026-12-01T00:30')
  })
  it('counts calendar days', () => {
    expect(daysBetween('2026-11-29', '2026-12-06')).toBe(7)
    expect(daysBetween('2026-12-06', '2026-11-29')).toBe(-7)
  })
  it('adds days and reads the hour', () => {
    expect(addDays('2026-12-04', -2)).toBe('2026-12-02')
    expect(hourOf('2026-12-01T18:58')).toBe(18)
  })
})

describe('formatDay (story calendar, BUILD_KIT weekdays)', () => {
  it('matches the kit: Sat 29 Nov, Mon 1 Dec, Wed 3 Dec, Fri 5 Dec, Mon 8 Dec', () => {
    expect(['2026-11-29', '2026-12-01', '2026-12-03', '2026-12-05', '2026-12-08'].map(formatDay)).toEqual([
      'Sat 29 Nov',
      'Mon 1 Dec',
      'Wed 3 Dec',
      'Fri 5 Dec',
      'Mon 8 Dec',
    ])
  })
})
