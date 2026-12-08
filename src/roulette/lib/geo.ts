import type { Period } from '../types'

const EARTH_MILES = 3958.8

export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_MILES * Math.asin(Math.min(1, Math.sqrt(h)))
}

const WEEK = 7 * 24 * 60
const toMin = (t: { day: number; hour: number; minute: number }) => t.day * 1440 + t.hour * 60 + t.minute

/**
 * Open now, from weekly periods. Returns null when hours are unknown.
 * A period with no close means open around the clock.
 */
export function isOpenAt(hours: Period[] | undefined, when: Date): boolean | null {
  if (!hours || hours.length === 0) return null
  const now = when.getDay() * 1440 + when.getHours() * 60 + when.getMinutes()
  for (const p of hours) {
    if (!p.close) return true
    const start = toMin(p.open)
    let end = toMin(p.close)
    if (end <= start) end += WEEK // wraps past Saturday night
    for (const t of [now, now + WEEK]) {
      if (t >= start && t < end) return true
    }
  }
  return false
}

export function formatMiles(mi: number): string {
  return mi < 10 ? `${mi.toFixed(1)} mi` : `${Math.round(mi)} mi`
}
