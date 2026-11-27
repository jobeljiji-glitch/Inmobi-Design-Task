import { daysBetween, dateOf } from './time'
import type { DateStr, Instant, LookEvent, Settings } from './types'

export type EligibilityReason =
  | 'ok'
  | 'notOptedIn'
  | 'off'
  | 'stopped'
  | 'tooEarly'
  | 'tooLate'
  | 'cannotArrive'

/** Calendar and orders are required; the photo is optional (flat-lay without it). */
export const isOptedIn = (s: Settings) => s.consent.calendar && s.consent.orders

/**
 * Step 2 "Eligible?": opted in · event 5–14 days away · an item can arrive
 * by travel − 1 day · not stopped for this event. Anything else: stay silent.
 */
export function eligibility(
  event: LookEvent,
  now: Instant,
  settings: Settings,
  deliveryEstimate: DateStr,
): EligibilityReason {
  if (!isOptedIn(settings)) return 'notOptedIn'
  if (settings.showMode === 'off') return 'off'
  if (settings.stoppedEventIds.includes(event.id)) return 'stopped'
  const days = daysBetween(dateOf(now), event.parts[0].date)
  if (days > 14) return 'tooEarly'
  if (days < 5) return 'tooLate'
  if (daysBetween(deliveryEstimate, event.deliverBy) < 0) return 'cannotArrive'
  return 'ok'
}

export const isEligible = (event: LookEvent, now: Instant, settings: Settings, deliveryEstimate: DateStr) =>
  eligibility(event, now, settings, deliveryEstimate) === 'ok'
