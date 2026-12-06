import type { Recipe, WeekPlan } from '../types'
import { batchesFor } from './planner'
import { formatAmount } from './format'

export const AISLE_ORDER = [
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Bakery & Bread',
  'Frozen',
  'Pantry: Grains, Pasta & Beans',
  'Pantry: Canned & Jarred',
  'Pantry: Oils & Vinegars',
  'Condiments & Sauces',
  'Baking',
  'Spices & Seasonings',
  'Snacks, Nuts & Dried Fruit',
  'Other',
]

export interface GroceryItem {
  key: string
  name: string
  aisle: string
  /** Summed amounts, one per unit (e.g. 2 can + 1 cup). */
  amounts: { unit: string; quantity: number }[]
  /** True when every use is "to taste" / no measured amount. */
  toTaste: boolean
  optional: boolean
  recipes: string[]
}

export interface GroceryAisle {
  aisle: string
  items: GroceryItem[]
}

/** Recipe ids in the plan with how many batches of each to make in total. */
export function plannedBatches(plan: WeekPlan, getRecipe: (id: string) => Recipe | undefined) {
  const out = new Map<string, { recipe: Recipe; batches: number }>()
  for (const day of plan.days) {
    if (!day.enabled) continue
    for (const slot of Object.values(day.meals)) {
      const recipe = slot?.recipeId ? getRecipe(slot.recipeId) : undefined
      if (!recipe) continue
      const prev = out.get(recipe.id)
      out.set(recipe.id, { recipe, batches: (prev?.batches ?? 0) + batchesFor(recipe, plan.people) })
    }
  }
  return out
}

export function buildGroceryList(plan: WeekPlan, getRecipe: (id: string) => Recipe | undefined): GroceryAisle[] {
  const items = new Map<string, GroceryItem>()
  for (const { recipe, batches } of plannedBatches(plan, getRecipe).values()) {
    for (const ing of recipe.ingredients) {
      if (!ing.aisle) continue // water and similar: nothing to buy
      const key = ing.ingredientId || ing.name.toLowerCase()
      let item = items.get(key)
      if (!item) {
        item = {
          key,
          name: ing.name,
          aisle: AISLE_ORDER.includes(ing.aisle) ? ing.aisle : 'Other',
          amounts: [],
          toTaste: true,
          optional: true,
          recipes: [],
        }
        items.set(key, item)
      }
      if (!item.recipes.includes(recipe.name)) item.recipes.push(recipe.name)
      if (!ing.optional) item.optional = false
      if (ing.quantity > 0) {
        item.toTaste = false
        const amt = item.amounts.find((a) => a.unit === ing.unit)
        if (amt) amt.quantity += ing.quantity * batches
        else item.amounts.push({ unit: ing.unit, quantity: ing.quantity * batches })
      }
    }
  }
  const aisles = new Map<string, GroceryItem[]>()
  for (const item of items.values()) {
    if (!aisles.has(item.aisle)) aisles.set(item.aisle, [])
    aisles.get(item.aisle)!.push(item)
  }
  return AISLE_ORDER.filter((a) => aisles.has(a)).map((aisle) => ({
    aisle,
    items: aisles.get(aisle)!.sort((a, b) => a.name.localeCompare(b.name)),
  }))
}

export function itemAmountText(item: GroceryItem): string {
  if (item.toTaste || item.amounts.length === 0) return item.optional ? 'to taste (optional)' : 'to taste'
  return item.amounts.map((a) => formatAmount(a.quantity, a.unit)).join(' + ')
}

export interface ExtraItem {
  id: string
  name: string
}

/** Plain-text list of what still needs buying, for sharing or saving. */
export function groceryText(
  aisles: GroceryAisle[],
  have: Record<string, boolean>,
  extras: ExtraItem[],
): string {
  const lines: string[] = ['Grocery list', '']
  for (const { aisle, items } of aisles) {
    const need = items.filter((i) => !have[i.key])
    if (!need.length) continue
    lines.push(aisle.toUpperCase())
    for (const i of need) lines.push(`☐ ${i.name}: ${itemAmountText(i)}`)
    lines.push('')
  }
  const extraNeed = extras.filter((e) => !have[e.id])
  if (extraNeed.length) {
    lines.push('EXTRAS')
    for (const e of extraNeed) lines.push(`☐ ${e.name}`)
    lines.push('')
  }
  return lines.join('\n').trim() + '\n'
}
