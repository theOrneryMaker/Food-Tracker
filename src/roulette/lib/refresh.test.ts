import { describe, expect, it } from 'vitest'
import { refreshCheck } from './refresh'
import type { PlaceCache } from '../types'

const center = { lat: 45.0, lng: -72.1 }
const place = (country?: string) => ({ id: 'a', name: 'A', cuisine: 'Thai', lat: 45, lng: -72.1, address: '', price: null, country })
const cache = (fetchedAt: string, country: string | null = 'US'): PlaceCache => ({ source: 'google', fetchedAt, center, places: [place(country ?? undefined)], skipped: 0 })
const now = new Date('2026-12-07T22:00:00')

describe('refreshCheck', () => {
  it('allows a first load', () => {
    expect(refreshCheck(null, null, now).allowed).toBe(true)
    expect(refreshCheck({ ...cache('2026-12-07T00:00:00Z'), source: 'sample' }, null, now).allowed).toBe(true)
  })
  it('allows a list without countries once', () => {
    expect(refreshCheck(cache('2026-12-07T00:00:00Z', null), center, now).allowed).toBe(true)
  })
  it('blocks a recent list nearby, with when it opens', () => {
    const c = refreshCheck(cache('2026-12-01T12:00:00Z'), center, now)
    expect(c.allowed).toBe(false)
    expect(c.why).toContain('24 days')
  })
  it('allows after 30 days', () => {
    expect(refreshCheck(cache('2026-11-01T12:00:00Z'), center, now).allowed).toBe(true)
  })
  it('allows 15+ miles away', () => {
    expect(refreshCheck(cache('2026-12-06T12:00:00Z'), { lat: 45.3, lng: -72.1 }, now).allowed).toBe(true) // ~21 miles north
    expect(refreshCheck(cache('2026-12-06T12:00:00Z'), { lat: 45.1, lng: -72.1 }, now).allowed).toBe(false) // ~7 miles
  })
})
