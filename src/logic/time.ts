import type { DateStr, Instant } from './types'

/** Minutes since epoch for a naive local instant (timezone-free arithmetic). */
export function toMinutes(t: Instant): number {
  const [d, hm = '00:00'] = t.split('T')
  const [y, mo, da] = d.split('-').map(Number)
  const [h, mi] = hm.split(':').map(Number)
  return Date.UTC(y, mo - 1, da, h, mi) / 60000
}

export function fromMinutes(m: number): Instant {
  return new Date(m * 60000).toISOString().slice(0, 16)
}

export const addHours = (t: Instant, h: number): Instant => fromMinutes(toMinutes(t) + h * 60)

export const dateOf = (t: Instant): DateStr => t.slice(0, 10)

export const hourOf = (t: Instant): number => Number(t.slice(11, 13))

/** Whole calendar days from `a` to `b` (b − a). */
export function daysBetween(a: DateStr, b: DateStr): number {
  return Math.round((toMinutes(`${b}T00:00`) - toMinutes(`${a}T00:00`)) / 1440)
}

export const addDays = (d: DateStr, n: number): DateStr =>
  dateOf(fromMinutes(toMinutes(`${d}T00:00`) + n * 1440))
