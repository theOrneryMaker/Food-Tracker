import type { Place } from '../types'

export const dollars = (n: number | null) => (n ? '$'.repeat(n) : '')

export function today(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function niceDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function mapsLink(p: Place): string {
  if (p.mapsUrl) return p.mapsUrl
  const q = encodeURIComponent(`${p.name} ${p.address}`)
  return `https://www.google.com/maps/search/?api=1&query=${q}`
}
