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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * The story calendar: BUILD_KIT names LS1 "Sat 29 Nov", the delivery "Wed 3 Dec" and travel "Fri" (the 2025
 * weekdays), while look.json dates carry 2026. Weekdays are counted from that anchor so every line matches the
 * kit (docs/decisions.md).
 */
const STORY_ANCHOR: { date: DateStr; weekday: number } = { date: '2026-11-29', weekday: 6 }

/** "2026-12-03" → "Wed 3 Dec" on the story calendar (timezone-free). */
export function formatDay(d: DateStr): string {
  const [, mo, da] = d.split('-').map(Number)
  const wd = (((STORY_ANCHOR.weekday + daysBetween(STORY_ANCHOR.date, d)) % 7) + 7) % 7
  return `${WEEKDAYS[wd]} ${da} ${MONTHS[mo - 1]}`
}

/** "2026-12-05" → "Fri". */
export const weekdayOf = (d: DateStr): string => formatDay(d).split(' ')[0]
