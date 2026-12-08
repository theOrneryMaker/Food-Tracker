import type { PlaceCache } from '../types'
import { milesBetween } from './geo'

/**
 * Josh's rule for refreshing the restaurant list (2026-12-07): only by hand, and only when
 * the list is more than 30 days old or the phone is 15+ miles from where it was loaded.
 * A list with no Google data yet, or one from before addresses kept their country
 * (needed by "US only"), can always be loaded.
 */
export const REFRESH_DAYS = 30
export const REFRESH_MILES = 15

export type RefreshCheck = { allowed: true; why: string } | { allowed: false; why: string }

export function refreshCheck(cache: PlaceCache | null, here: { lat: number; lng: number } | null, now: Date): RefreshCheck {
  if (!cache || cache.source !== 'google') return { allowed: true, why: 'No restaurant list loaded yet.' }
  if (cache.places.some((p) => !p.country)) return { allowed: true, why: 'One refresh lets "US only" tell which side of the border each place is on.' }
  const days = Math.floor((now.getTime() - new Date(cache.fetchedAt).getTime()) / 86_400_000)
  if (days >= REFRESH_DAYS) return { allowed: true, why: `The list is ${days} days old.` }
  const miles = here ? milesBetween(here, cache.center) : null
  if (miles != null && miles >= REFRESH_MILES) return { allowed: true, why: `You're ${Math.round(miles)} miles from where the list was loaded.` }
  const left = REFRESH_DAYS - days
  return {
    allowed: false,
    why: `Refresh opens in ${left} day${left === 1 ? '' : 's'}, or once you're ${REFRESH_MILES}+ miles from where the list was loaded${miles != null ? ` (now ${miles < 1 ? 'under 1' : Math.round(miles)} mi)` : ''}.`,
  }
}
