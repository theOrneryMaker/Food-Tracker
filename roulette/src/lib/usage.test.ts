import { describe, expect, it } from 'vitest'
import { blockReason, current } from './usage'

describe('usage guard', () => {
  it('resets each month and allows the first load', () => {
    const u = current({ month: '2026-11', requests: 880, lastLoad: '2026-11-30' }, '2026-12-01')
    expect(u.requests).toBe(0)
    expect(blockReason(u, '2026-12-01', 35)).toBeNull()
  })
  it('allows one load a day', () => {
    expect(blockReason({ month: '2026-12', requests: 35, lastLoad: '2026-12-06' }, '2026-12-06', 35)).toMatch(/today/)
    expect(blockReason({ month: '2026-12', requests: 35, lastLoad: '2026-12-06' }, '2026-12-07', 35)).toBeNull()
  })
  it('stops before passing the monthly limit', () => {
    expect(blockReason({ month: '2026-12', requests: 870, lastLoad: null }, '2026-12-20', 35)).toMatch(/used up/)
    expect(blockReason({ month: '2026-12', requests: 865, lastLoad: null }, '2026-12-20', 35)).toBeNull()
  })
})
