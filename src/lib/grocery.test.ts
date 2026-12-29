import { describe, expect, it } from 'vitest'
import { getRecipe } from './recipes'
import { buildGroceryList, groceryText, itemAmountText } from './grocery'
import { formatQuantity } from './format'
import type { WeekPlan } from '../types'

function planOf(ids: string[], people: number): WeekPlan {
  return {
    createdAt: 'x',
    people,
    days: Array.from({ length: 7 }, (_, i) => ({
      enabled: true,
      profiles: [],
      meals: ids[i] ? { dinner: { recipeId: ids[i] } } : {},
    })),
  }
}

describe('buildGroceryList', () => {
  it('scales by batches and merges the same ingredient across recipes', () => {
    const r = getRecipe('green-bean-bacon-salad')! // serves 8, 1 lb bacon
    const plan = planOf([r.id, r.id], 8) // two full batches
    const items = buildGroceryList(plan, getRecipe).flatMap((a) => a.items)
    const bacon = items.find((i) => i.key === 'bacon')!
    expect(bacon.amounts).toEqual([{ unit: 'lb', quantity: 2 }])
    expect(itemAmountText(bacon, 'imperial')).toBe('2 lb')
    const salt = items.find((i) => i.key === 'salt')!
    expect(itemAmountText(salt, 'imperial')).toBe('to taste (optional)')
  })

  it('skips water and orders aisles like a store', () => {
    const plan = planOf(['ground-beef-noodle-bowls'], 4)
    const aisles = buildGroceryList(plan, getRecipe)
    expect(aisles.flatMap((a) => a.items).some((i) => i.key === 'water')).toBe(false)
    expect(aisles[0].aisle).toBe('Produce')
  })

  it('exports only what is left to buy', () => {
    const plan = planOf(['green-bean-bacon-salad'], 8)
    const aisles = buildGroceryList(plan, getRecipe)
    const text = groceryText(aisles, { bacon: true }, [{ id: 'e1', name: 'milk' }], 'imperial')
    expect(text).not.toContain('bacon')
    expect(text).toContain('red onion: 1')
    expect(text).toContain('canned cut green beans: 4 cans')
    expect(text).toContain('☐ milk')
  })
})

describe('formatQuantity', () => {
  it('uses kitchen fractions', () => {
    expect(formatQuantity(1.5)).toBe('1½')
    expect(formatQuantity(0.333)).toBe('⅓')
    expect(formatQuantity(2)).toBe('2')
    expect(formatQuantity(0.99)).toBe('1')
    expect(formatQuantity(0.75)).toBe('¾')
  })
})
