import type { Period, Place } from '../types'
import { filterChains } from './chains'

/**
 * Builds the area's restaurant list from Google Places (New) Nearby Search.
 * Each request returns at most 20 places, so we ask once per cuisine type plus a few
 * plain "restaurant" searches. That is about 35 requests per refresh, well inside
 * Google's 1,000 free requests a month as long as the list is refreshed now and then.
 * Spinning never calls Google.
 */

const ENDPOINT = 'https://places.googleapis.com/v1/places:searchNearby'
const FIELDS = [
  'places.id', 'places.displayName', 'places.primaryType', 'places.primaryTypeDisplayName', 'places.types',
  'places.location', 'places.shortFormattedAddress', 'places.formattedAddress', 'places.priceLevel', 'places.rating',
  'places.userRatingCount', 'places.regularOpeningHours.periods', 'places.googleMapsUri', 'places.businessStatus',
].join(',')

export const CUISINE_TYPES = [
  'american_restaurant', 'barbecue_restaurant', 'brazilian_restaurant', 'breakfast_restaurant', 'brunch_restaurant',
  'chinese_restaurant', 'french_restaurant', 'greek_restaurant', 'hamburger_restaurant', 'indian_restaurant',
  'indonesian_restaurant', 'italian_restaurant', 'japanese_restaurant', 'korean_restaurant', 'lebanese_restaurant',
  'mediterranean_restaurant', 'mexican_restaurant', 'middle_eastern_restaurant', 'pizza_restaurant', 'ramen_restaurant',
  'seafood_restaurant', 'spanish_restaurant', 'steak_house', 'sushi_restaurant', 'thai_restaurant', 'turkish_restaurant',
  'vegan_restaurant', 'vegetarian_restaurant', 'vietnamese_restaurant', 'sandwich_shop', 'bar_and_grill', 'diner',
]

/** Requests one full load sends. */
export const REQUESTS_PER_LOAD = 3 + CUISINE_TYPES.length

const MAX_RADIUS_M = 50_000
const PRICE: Record<string, number> = {
  PRICE_LEVEL_FREE: 1, PRICE_LEVEL_INEXPENSIVE: 1, PRICE_LEVEL_MODERATE: 2, PRICE_LEVEL_EXPENSIVE: 3, PRICE_LEVEL_VERY_EXPENSIVE: 4,
}

interface GPlace {
  id: string
  displayName?: { text: string }
  primaryType?: string
  primaryTypeDisplayName?: { text: string }
  types?: string[]
  location?: { latitude: number; longitude: number }
  shortFormattedAddress?: string
  formattedAddress?: string
  priceLevel?: string
  rating?: number
  userRatingCount?: number
  regularOpeningHours?: { periods?: Period[] }
  googleMapsUri?: string
  businessStatus?: string
}

/** The country at the end of Google's full address: "US", "CA", or the name as Google wrote it. */
export function countryOf(formattedAddress: string | undefined): string | undefined {
  const last = formattedAddress?.split(',').pop()?.trim()
  if (!last) return undefined
  if (/^(USA|US|United States( of America)?)$/i.test(last)) return 'US'
  if (/^(Canada|CA)$/i.test(last)) return 'CA'
  // An address without a country part ends in a state and ZIP code, like "VT 05830".
  if (/^[A-Z]{2} \d{5}(-\d{4})?$/.test(last)) return 'US'
  if (/^[A-Z]{2} [A-Z]\d[A-Z] ?\d[A-Z]\d$/i.test(last)) return 'CA'
  return last
}

const titleCase = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export function cuisineOf(p: { primaryType?: string; primaryTypeDisplayName?: { text: string }; types?: string[] }): string {
  const pt = p.primaryType
  if (pt && pt !== 'restaurant' && pt !== 'food' && p.primaryTypeDisplayName?.text) {
    return p.primaryTypeDisplayName.text.replace(/\s*restaurant$/i, '').trim() || 'Restaurant'
  }
  const t = (p.types ?? []).find((x) => x.endsWith('_restaurant') && x !== 'restaurant')
  if (t) return titleCase(t.replace(/_restaurant$/, ''))
  if (pt === 'steak_house' || p.types?.includes('steak_house')) return 'Steakhouse'
  return 'Restaurant'
}

async function search(key: string, center: { lat: number; lng: number }, radiusM: number, type: string, rank: 'POPULARITY' | 'DISTANCE') {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
    body: JSON.stringify({
      includedTypes: [type],
      maxResultCount: 20,
      rankPreference: rank,
      locationRestriction: { circle: { center: { latitude: center.lat, longitude: center.lng }, radius: radiusM } },
    }),
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    const err = new Error(`Google said ${res.status}: ${body.slice(0, 300)}`) as Error & { status: number }
    err.status = res.status
    throw err
  }
  const json = (await res.json()) as { places?: GPlace[] }
  return json.places ?? []
}

export async function fetchGooglePlaces(
  key: string,
  center: { lat: number; lng: number },
  radiusMiles: number,
  onProgress?: (done: number, total: number) => void,
  /** Called once per request actually sent, so callers can count usage even when a load fails. */
  onRequest?: () => void,
): Promise<{ places: Place[]; skipped: number; requests: number }> {
  const radiusM = Math.min(MAX_RADIUS_M, Math.round(radiusMiles * 1609.34))
  const jobs: [string, number, 'POPULARITY' | 'DISTANCE'][] = [
    ['restaurant', radiusM, 'POPULARITY'],
    ['restaurant', Math.min(radiusM, 8000), 'DISTANCE'],
    ['restaurant', Math.min(radiusM, 20000), 'POPULARITY'],
    ...CUISINE_TYPES.map((t) => [t, radiusM, 'POPULARITY'] as [string, number, 'POPULARITY']),
  ]
  const found = new Map<string, GPlace>()
  let done = 0
  let firstError: Error | null = null
  let okCount = 0
  // A few at a time so the phone stays responsive.
  for (let i = 0; i < jobs.length; i += 4) {
    const batch = jobs.slice(i, i + 4)
    const results = await Promise.allSettled(
      batch.map(([t, r, rank]) => {
        onRequest?.()
        return search(key, center, r, t, rank)
      }),
    )
    for (const r of results) {
      done++
      if (r.status === 'fulfilled') {
        okCount++
        for (const p of r.value) found.set(p.id, p)
      } else {
        firstError ??= r.reason as Error
        // A bad key or no billing fails every request: stop right away.
        const status = (r.reason as { status?: number }).status
        if (status === 401 || status === 403) throw r.reason
      }
    }
    onProgress?.(done, jobs.length)
  }
  if (okCount === 0 && firstError) throw firstError

  const raw = [...found.values()]
    .filter((p) => p.location && p.displayName?.text && (!p.businessStatus || p.businessStatus === 'OPERATIONAL'))
    .map((p) => ({ ...p, name: p.displayName!.text, types: p.types ?? [] }))
  const { keep, skipped } = filterChains(raw)
  const places: Place[] = keep.map((p) => ({
    id: p.id,
    name: p.name,
    cuisine: cuisineOf(p),
    lat: p.location!.latitude,
    lng: p.location!.longitude,
    address: p.shortFormattedAddress ?? p.formattedAddress ?? '',
    price: p.priceLevel ? (PRICE[p.priceLevel] ?? null) : null,
    rating: p.rating,
    ratingCount: p.userRatingCount,
    hours: p.regularOpeningHours?.periods,
    mapsUrl: p.googleMapsUri,
    country: countryOf(p.formattedAddress),
  }))
  return { places, skipped: skipped.length, requests: jobs.length }
}
