import type { DaySettings, PlanSettings, PlannableMeal, Recipe, WeekPlan } from '../types'
import { PLANNABLE_MEALS } from '../types'

export type Rng = () => number

export function defaultSettings(): PlanSettings {
  return {
    people: 4,
    days: Array.from({ length: 7 }, () => ({
      enabled: true,
      meals: ['dinner'] as PlannableMeal[],
      profiles: [],
    })),
  }
}

/** Recipes that can fill a meal slot on a day with the given profiles (all must match). */
export function candidatesFor(recipes: Recipe[], meal: PlannableMeal, profiles: string[]): Recipe[] {
  return recipes.filter(
    (r) => r.mealTypes.includes(meal) && profiles.every((p) => r.profiles.includes(p)),
  )
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)]
}

/**
 * Picks a recipe for a slot, preferring ones not yet used this week,
 * then ones used least often, so the week stays varied.
 */
export function pickRecipe(
  recipes: Recipe[],
  meal: PlannableMeal,
  profiles: string[],
  usage: Map<string, number>,
  rng: Rng,
  exclude?: string | null,
): string | null {
  let pool = candidatesFor(recipes, meal, profiles)
  if (exclude && pool.length > 1) pool = pool.filter((r) => r.id !== exclude)
  if (pool.length === 0) return null
  const least = Math.min(...pool.map((r) => usage.get(r.id) ?? 0))
  return pick(
    pool.filter((r) => (usage.get(r.id) ?? 0) === least),
    rng,
  ).id
}

export function usageOf(plan: WeekPlan): Map<string, number> {
  const usage = new Map<string, number>()
  for (const day of plan.days) {
    if (!day.enabled) continue
    for (const m of Object.values(day.meals)) {
      if (m?.recipeId) usage.set(m.recipeId, (usage.get(m.recipeId) ?? 0) + 1)
    }
  }
  return usage
}

/**
 * Builds a new week. Meals locked in `previous` stay put when their day and
 * meal are still being planned; everything else is picked fresh.
 */
export function generatePlan(
  recipes: Recipe[],
  settings: PlanSettings,
  rng: Rng = Math.random,
  previous?: WeekPlan | null,
): WeekPlan {
  const usage = new Map<string, number>()
  const kept = (di: number, meal: PlannableMeal) => {
    const d = settings.days[di]
    const slot = previous?.days[di]?.meals[meal]
    return d.enabled && d.meals.includes(meal) && slot?.locked && slot.recipeId ? slot : null
  }
  settings.days.forEach((_, di) => {
    for (const meal of PLANNABLE_MEALS) {
      const k = kept(di, meal)
      if (k?.recipeId) usage.set(k.recipeId, (usage.get(k.recipeId) ?? 0) + 1)
    }
  })
  const days = settings.days.map((d: DaySettings, di) => {
    const meals: WeekPlan['days'][number]['meals'] = {}
    if (d.enabled) {
      for (const meal of PLANNABLE_MEALS) {
        if (!d.meals.includes(meal)) continue
        const k = kept(di, meal)
        if (k) {
          meals[meal] = { ...k }
          continue
        }
        const recipeId = pickRecipe(recipes, meal, d.profiles, usage, rng)
        if (recipeId) usage.set(recipeId, (usage.get(recipeId) ?? 0) + 1)
        meals[meal] = { recipeId }
      }
    }
    return { enabled: d.enabled, profiles: [...d.profiles], meals }
  })
  return { createdAt: new Date().toISOString(), people: settings.people, days }
}

/** Swap one slot for a different random recipe that fits the same day. */
export function rerollSlot(
  recipes: Recipe[],
  plan: WeekPlan,
  dayIndex: number,
  meal: PlannableMeal,
  rng: Rng = Math.random,
): WeekPlan {
  const day = plan.days[dayIndex]
  const current = day.meals[meal]?.recipeId ?? null
  const usage = usageOf(plan)
  if (current) usage.set(current, (usage.get(current) ?? 1) - 1)
  const recipeId = pickRecipe(recipes, meal, day.profiles, usage, rng, current)
  return setSlot(plan, dayIndex, meal, recipeId)
}

export function setSlot(plan: WeekPlan, dayIndex: number, meal: PlannableMeal, recipeId: string | null): WeekPlan {
  return updateSlot(plan, dayIndex, meal, { recipeId, locked: false })
}

export function toggleSlotLock(plan: WeekPlan, dayIndex: number, meal: PlannableMeal): WeekPlan {
  const slot = plan.days[dayIndex].meals[meal]
  if (!slot) return plan
  return updateSlot(plan, dayIndex, meal, { ...slot, locked: !slot.locked })
}

function updateSlot(plan: WeekPlan, dayIndex: number, meal: PlannableMeal, slot: WeekPlan['days'][number]['meals'][PlannableMeal]): WeekPlan {
  return {
    ...plan,
    days: plan.days.map((d, i) => (i === dayIndex ? { ...d, meals: { ...d.meals, [meal]: slot } } : d)),
  }
}

/** Each planned recipe once, in week order, with where it's served and how many batches. */
export function plannedRecipes(plan: WeekPlan, getRecipe: (id: string) => Recipe | undefined) {
  const out = new Map<string, { recipe: Recipe; batches: number; servedAt: { day: number; meal: PlannableMeal }[] }>()
  plan.days.forEach((day, di) => {
    if (!day.enabled) return
    for (const meal of PLANNABLE_MEALS) {
      const recipe = day.meals[meal]?.recipeId ? getRecipe(day.meals[meal]!.recipeId!) : undefined
      if (!recipe) continue
      const entry = out.get(recipe.id) ?? { recipe, batches: batchesFor(recipe, plan.people), servedAt: [] }
      entry.servedAt.push({ day: di, meal })
      out.set(recipe.id, entry)
    }
  })
  return [...out.values()]
}

/**
 * How many times to make a recipe so it feeds `people`, in half-batch steps
 * (a recipe that serves 8 for 4 people is a half batch).
 */
export function batchesFor(recipe: Recipe, people: number): number {
  const exact = people / Math.max(1, recipe.servings)
  return Math.max(0.5, Math.ceil(exact * 2 - 1e-9) / 2)
}
