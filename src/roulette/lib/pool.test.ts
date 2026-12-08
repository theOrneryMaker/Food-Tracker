import { describe, expect, it } from 'vitest'
import { buildPool, pickRandom } from './pool'
import { countryOf } from './google'
import { sampleCache, SAMPLE_CENTER } from './sample'
import type { SpinSettings } from '../types'

const base: SpinSettings = { radiusMiles: 30, prices: [], openNow: false, newCuisineOnly: false }
const cache = sampleCache()
// Tuesday 2026-12-08, 12:30
const now = new Date(2026, 11, 8, 12, 30)

describe('pool', () => {
  it('sample data drops the chains and fast food', () => {
    expect(cache.skipped).toBe(4)
    expect(cache.places.some((p) => p.name.includes('Olive Garden'))).toBe(false)
  })
  it('filters by radius, price, open now and hidden', () => {
    const all = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: base, tried: {}, hidden: {}, now })
    expect(all.length).toBe(cache.places.length)
    const near = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: { ...base, radiusMiles: 5 }, tried: {}, hidden: {}, now })
    expect(near.every((c) => c.miles <= 5)).toBe(true)
    expect(near.length).toBeLessThan(all.length)
    const cheap = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: { ...base, prices: [1] }, tried: {}, hidden: {}, now })
    expect(cheap.every((c) => c.place.price === 1)).toBe(true)
    const open = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: { ...base, openNow: true }, tried: {}, hidden: {}, now })
    expect(open.every((c) => c.open !== false)).toBe(true)
    expect(open.length).toBeLessThan(all.length)
    const id = all[0].place.id
    const hid = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: base, tried: {}, hidden: { [id]: { name: 'x', date: '' } }, now })
    expect(hid.find((c) => c.place.id === id)).toBeUndefined()
  })
  it('tried places leave the pool unless marked go again, and new-cuisine mode skips tried cuisines', () => {
    const thai = cache.places.find((p) => p.cuisine === 'Thai')!
    const entry = { name: thai.name, cuisine: 'Thai', visits: ['2026-12-01'], rating: 4, notes: '', goAgain: false }
    let pool = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: base, tried: { [thai.id]: entry }, hidden: {}, now })
    expect(pool.find((c) => c.place.id === thai.id)).toBeUndefined()
    pool = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: base, tried: { [thai.id]: { ...entry, goAgain: true } }, hidden: {}, now })
    expect(pool.find((c) => c.place.id === thai.id)?.again).toBe(true)
    pool = buildPool({ places: cache.places, here: SAMPLE_CENTER, settings: { ...base, newCuisineOnly: true }, tried: { [thai.id]: entry }, hidden: {}, now })
    expect(pool.some((c) => c.place.cuisine === 'Thai')).toBe(false)
  })
  it('does not land on the same place twice in a row', () => {
    const pool = buildPool({ places: cache.places.slice(0, 2), here: SAMPLE_CENTER, settings: base, tried: {}, hidden: {}, now })
    for (let i = 0; i < 10; i++) expect(pickRandom(pool, pool[0].place.id)?.place.id).toBe(pool[1].place.id)
  })
})

describe('US only', () => {
  it('reads the country from the end of the address', () => {
    expect(countryOf('12 Main St, Derby Line, VT 05830, USA')).toBe('US')
    expect(countryOf('45 Rue Dufferin, Stanstead, QC J0B 3E5, Canada')).toBe('CA')
    expect(countryOf('12 Main St, Derby Line, VT 05830')).toBe('US')
    expect(countryOf('45 Rue Dufferin, Stanstead, QC J0B 3E5')).toBe('CA')
    expect(countryOf(undefined)).toBeUndefined()
  })
  it('skips places outside the US, and keeps places whose country is unknown', () => {
    const now = new Date('2026-12-07T19:00:00')
    const mk = (id: string, country?: string) => ({ id, name: id, cuisine: 'Thai', lat: 0, lng: 0, address: '', price: null, country })
    const places = [mk('us', 'US'), mk('ca', 'CA'), mk('old')]
    const settings = { radiusMiles: 30, prices: [], openNow: false, newCuisineOnly: false }
    const ids = (usOnly: boolean) => buildPool({ places, here: { lat: 0, lng: 0 }, settings: { ...settings, usOnly }, tried: {}, hidden: {}, now }).map((c) => c.place.id)
    expect(ids(false)).toEqual(['us', 'ca', 'old'])
    expect(ids(true)).toEqual(['us', 'old'])
  })
})
