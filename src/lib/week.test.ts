import { describe, expect, it } from 'vitest'
import type { WeekPlan } from '../types'
import { dayOfMonth, likelyWeek, mondayOf, planWeek, weekRange, weekTitle } from './week'

const wed = new Date(2026, 11, 30, 14)
const day = (enabled: boolean) => ({ enabled, meals: {} })
const plan = (enabled: boolean, more: Partial<WeekPlan> = {}) =>
  ({ createdAt: new Date(2026, 11, 16, 12).toISOString(), days: Array.from({ length: 7 }, () => day(enabled)), ...more }) as unknown as WeekPlan

describe('weeks', () => {
  it('starts weeks on Monday, across the new year', () => {
    expect(mondayOf(wed)).toBe('2026-12-28')
    expect(mondayOf(new Date(2027, 0, 3, 23))).toBe('2026-12-28')
    expect(mondayOf(new Date(2027, 0, 4))).toBe('2027-01-04')
    expect(dayOfMonth('2026-12-28', 4)).toBe(1)
  })
  it('names weeks from today', () => {
    expect(weekTitle('2026-12-28', wed)).toBe('This week')
    expect(weekTitle('2027-01-04', wed)).toBe('Next week')
    expect(weekTitle('2026-12-21', wed)).toBe('Last week')
    expect(weekTitle('2026-12-14', wed)).toBe('Past week')
  })
  it('shortens ranges inside one month', () => {
    expect(weekRange('2026-12-21')).toMatch(/21–27$/)
    expect(weekRange('2026-12-28')).toMatch(/28 – .*3$/)
  })
  it('dates older plans by when they were made, and moves empty past weeks to now', () => {
    expect(planWeek(plan(true), wed)).toBe('2026-12-14')
    expect(planWeek(plan(false), wed)).toBe('2026-12-28')
    expect(planWeek(plan(true, { weekOf: '2027-01-04' }), wed)).toBe('2027-01-04')
    expect(planWeek(plan(false, { weekOf: '2027-01-04' }), wed)).toBe('2027-01-04')
  })
  it('suggests next week from Friday on', () => {
    expect(likelyWeek(wed)).toBe('2026-12-28')
    expect(likelyWeek(new Date(2027, 0, 1))).toBe('2027-01-04')
  })
})
