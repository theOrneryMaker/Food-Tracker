import { describe, expect, it } from 'vitest'
import { RECIPES, getRecipe } from './recipes'
import { batchesFor, candidatesFor, defaultSettings, generatePlan, plannedRecipes, rerollSlot, setSlot, toggleSlotLock, usageOf } from './planner'
import type { PlanSettings } from '../types'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32
    return seed / 2 ** 32
  }
}

describe('generatePlan', () => {
  it('fills only enabled days and chosen meals', () => {
    const s = defaultSettings()
    s.days[2].enabled = false
    s.days[0].meals = ['breakfast', 'dinner']
    const plan = generatePlan(RECIPES, s, seeded(1))
    expect(Object.keys(plan.days[0].meals).sort()).toEqual(['breakfast', 'dinner'])
    expect(plan.days[2].meals).toEqual({})
    expect(plan.days[1].meals.dinner?.recipeId).toBeTruthy()
  })

  it('respects every profile picked for the day and the meal type', () => {
    const s: PlanSettings = defaultSettings()
    s.days = s.days.map(() => ({ enabled: true, meals: ['dinner', 'lunch'], profiles: ['vegetarian', 'gluten-free'] }))
    const plan = generatePlan(RECIPES, s, seeded(7))
    for (const day of plan.days) {
      for (const [meal, slot] of Object.entries(day.meals)) {
        const r = getRecipe(slot!.recipeId)!
        expect(r.mealTypes).toContain(meal)
        expect(r.profiles).toEqual(expect.arrayContaining(['vegetarian', 'gluten-free']))
      }
    }
  })

  it('does not repeat a dinner within the week when enough recipes fit', () => {
    const plan = generatePlan(RECIPES, defaultSettings(), seeded(3))
    const ids = plan.days.map((d) => d.meals.dinner?.recipeId)
    expect(new Set(ids).size).toBe(7)
  })

  it('leaves a slot empty when nothing matches', () => {
    const s = defaultSettings()
    s.days[0].profiles = ['vegan', 'high-protein', 'low-carb', 'quick', 'kid-friendly']
    expect(candidatesFor(RECIPES, 'dinner', s.days[0].profiles)).toHaveLength(0)
    const plan = generatePlan(RECIPES, s, seeded(2))
    expect(plan.days[0].meals.dinner).toEqual({ recipeId: null })
  })
})

describe('rerollSlot', () => {
  it('swaps to a different fitting recipe', () => {
    const plan = generatePlan(RECIPES, defaultSettings(), seeded(5))
    const before = plan.days[0].meals.dinner!.recipeId
    const after = rerollSlot(RECIPES, plan, 0, 'dinner', seeded(9))
    expect(after.days[0].meals.dinner!.recipeId).not.toBe(before)
    expect(getRecipe(after.days[0].meals.dinner!.recipeId)!.mealTypes).toContain('dinner')
    expect(after.days[1]).toBe(plan.days[1])
    expect([...usageOf(after).values()].every((n) => n === 1)).toBe(true)
  })
})

describe('batchesFor', () => {
  const r = (servings: number) => ({ ...RECIPES[0], servings })
  it('rounds up to half batches', () => {
    expect(batchesFor(r(8), 4)).toBe(0.5)
    expect(batchesFor(r(4), 4)).toBe(1)
    expect(batchesFor(r(6), 4)).toBe(1)
    expect(batchesFor(r(2), 5)).toBe(2.5)
    expect(batchesFor(r(12), 1)).toBe(0.5)
  })
})

describe('locking', () => {
  it('keeps locked meals when the week is regenerated', () => {
    const s = defaultSettings()
    const first = generatePlan(RECIPES, s, seeded(11))
    const keep = first.days[3].meals.dinner!.recipeId
    const withLock = toggleSlotLock(first, 3, 'dinner')
    for (let seed = 1; seed < 20; seed++) {
      const next = generatePlan(RECIPES, s, seeded(seed), withLock)
      expect(next.days[3].meals.dinner).toEqual({ recipeId: keep, locked: true })
      // the kept recipe isn't repeated on another night
      expect(next.days.filter((d) => d.meals.dinner?.recipeId === keep)).toHaveLength(1)
    }
  })

  it('drops a locked meal whose day is no longer planned', () => {
    const s = defaultSettings()
    const plan = toggleSlotLock(generatePlan(RECIPES, s, seeded(4)), 0, 'dinner')
    s.days[0].enabled = false
    expect(generatePlan(RECIPES, s, seeded(4), plan).days[0].meals).toEqual({})
  })

  it('lists each planned recipe once with where it is served', () => {
    let plan = generatePlan(RECIPES, defaultSettings(), seeded(8))
    plan = setSlot(plan, 1, 'dinner', plan.days[0].meals.dinner!.recipeId)
    const list = plannedRecipes(plan, getRecipe)
    expect(list).toHaveLength(6)
    expect(list[0].servedAt).toEqual([
      { day: 0, meal: 'dinner' },
      { day: 1, meal: 'dinner' },
    ])
  })
})
