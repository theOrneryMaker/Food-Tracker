import { describe, expect, it } from 'vitest'
import { isOpenAt, milesBetween } from './geo'

// 2026-12-06 is a Sunday (day 0).
const at = (day: number, h: number, m = 0) => new Date(2026, 11, 6 + day, h, m)

describe('geo', () => {
  it('measures miles', () => {
    const d = milesBetween({ lat: 40, lng: -75 }, { lat: 40.1, lng: -75 })
    expect(d).toBeGreaterThan(6.8)
    expect(d).toBeLessThan(7.0)
  })
  it('knows open hours', () => {
    const hours = [{ open: { day: 2, hour: 11, minute: 0 }, close: { day: 2, hour: 21, minute: 0 } }]
    expect(isOpenAt(hours, at(2, 12))).toBe(true)
    expect(isOpenAt(hours, at(2, 21))).toBe(false)
    expect(isOpenAt(hours, at(3, 12))).toBe(false)
    expect(isOpenAt(undefined, at(2, 12))).toBe(null)
  })
  it('handles late nights past midnight and Saturday into Sunday', () => {
    const late = [{ open: { day: 5, hour: 17, minute: 0 }, close: { day: 6, hour: 1, minute: 0 } }]
    expect(isOpenAt(late, at(6, 0, 30))).toBe(true)
    const sat = [{ open: { day: 6, hour: 18, minute: 0 }, close: { day: 0, hour: 2, minute: 0 } }]
    expect(isOpenAt(sat, at(0, 1))).toBe(true)
    expect(isOpenAt(sat, at(0, 3))).toBe(false)
  })
  it('treats a period with no close as always open', () => {
    expect(isOpenAt([{ open: { day: 0, hour: 0, minute: 0 } }], at(4, 3))).toBe(true)
  })
})
