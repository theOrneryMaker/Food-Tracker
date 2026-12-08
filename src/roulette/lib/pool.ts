import type { HiddenEntry, Place, SpinSettings, TriedEntry } from '../types'
import { isOpenAt, milesBetween } from './geo'

export interface PoolInput {
  places: Place[]
  here: { lat: number; lng: number }
  settings: SpinSettings
  tried: Record<string, TriedEntry>
  hidden: Record<string, HiddenEntry>
  now: Date
}

export interface Candidate {
  place: Place
  miles: number
  open: boolean | null
  /** Tried before and put back with "go again". */
  again: boolean
}

/** Cuisines the family has already tried (case-insensitive). */
export function triedCuisines(tried: Record<string, TriedEntry>): Set<string> {
  return new Set(Object.values(tried).map((t) => t.cuisine.toLowerCase()))
}

/** The places a spin can land on, with the reason counts for the summary line. */
export function buildPool({ places, here, settings, tried, hidden, now }: PoolInput) {
  const doneCuisines = triedCuisines(tried)
  const pool: Candidate[] = []
  for (const place of places) {
    if (hidden[place.id]) continue
    const t = tried[place.id]
    if (t && !t.goAgain) continue
    const miles = milesBetween(here, place)
    if (miles > settings.radiusMiles) continue
    if (settings.prices.length > 0 && place.price != null && !settings.prices.includes(place.price)) continue
    const open = isOpenAt(place.hours, now)
    if (settings.openNow && open === false) continue
    if (settings.usOnly && place.country && place.country !== 'US') continue
    if (settings.newCuisineOnly && doneCuisines.has(place.cuisine.toLowerCase())) continue
    pool.push({ place, miles, open, again: !!t })
  }
  return pool
}

export function pickRandom<T extends { place: Place }>(pool: T[], avoidId?: string, rand = Math.random): T | null {
  if (pool.length === 0) return null
  const choices = pool.length > 1 && avoidId ? pool.filter((c) => c.place.id !== avoidId) : pool
  return choices[Math.floor(rand() * choices.length)]
}
