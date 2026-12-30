import type { DayPlan, MealType, PlannableMeal, PlannedMeal, PrepKey, Recipe, UsualServings, WeekMeal, WeekPlan } from '../types'
import { PREP_KEYS, WEEK_MEALS, mealTypeOf, prepOf, prepSlot } from '../types'

export type Rng = () => number

/** Recipes that can fill a meal slot and match every one of the given profiles. */
export function candidatesFor(recipes: Recipe[], meal: MealType, profiles: string[]): Recipe[] {
  return recipes.filter(
    (r) => r.mealTypes.includes(meal) && profiles.every((p) => r.profiles.includes(p)),
  )
}

/** What the household likes: favorites come up more often, disliked recipes never get picked at random. */
export interface Prefs {
  favorites?: string[]
  disliked?: string[]
}

/** How much more often a favorite gets picked than another recipe that fits. */
export const FAVORITE_WEIGHT = 3

/**
 * Picks from a pool, leaving out disliked recipes, preferring ones used least
 * this week (so the week stays varied) and favoring favorites among those.
 */
function pickFrom(pool: Recipe[], usage: Map<string, number>, rng: Rng, exclude?: string | null, prefs: Prefs = {}): string | null {
  const disliked = new Set(prefs.disliked ?? [])
  pool = pool.filter((r) => !disliked.has(r.id))
  if (exclude && pool.length > 1) pool = pool.filter((r) => r.id !== exclude)
  if (pool.length === 0) return null
  const least = Math.min(...pool.map((r) => usage.get(r.id) ?? 0))
  const fresh = pool.filter((r) => (usage.get(r.id) ?? 0) === least)
  const favs = new Set(prefs.favorites ?? [])
  const weight = (r: Recipe) => (favs.has(r.id) ? FAVORITE_WEIGHT : 1)
  let x = rng() * fresh.reduce((sum, r) => sum + weight(r), 0)
  for (const r of fresh) {
    x -= weight(r)
    if (x < 0) return r.id
  }
  return fresh[fresh.length - 1].id
}

/** Picks a recipe for a slot; see pickFrom. */
export function pickRecipe(
  recipes: Recipe[],
  meal: WeekMeal,
  profiles: string[],
  usage: Map<string, number>,
  rng: Rng,
  exclude?: string | null,
  prefs?: Prefs,
): string | null {
  return pickFrom(candidatesFor(recipes, mealTypeOf(meal), profiles), usage, rng, exclude, prefs)
}

/** The usual servings for a meal. */
export const usualFor = (usual: UsualServings, meal: PlannableMeal) => (prepOf(meal) ? usual.lunch : usual[meal as 'breakfast' | 'dinner'])

export const slotServings = (plan: WeekPlan, slot: PlannedMeal) => slot.servings ?? plan.people

/** Days (Monday = 0) a prep covers. */
export function prepDays(days: DayPlan[], key: PrepKey): number[] {
  return days.flatMap((d, i) => (d.enabled && d.meals[prepSlot(key)] ? [i] : []))
}

export interface PrepAdvice {
  /** ok: keeps in the fridge for every day; freeze: freeze some portions; bad: won't hold up. */
  status: 'ok' | 'freeze' | 'bad'
  fridge: number[]
  freeze: number[]
}

/**
 * Whether a recipe cooked the day before the first prep day keeps until the
 * last one. Days a recipe can't stay in the fridge go to the freezer if it freezes.
 */
export function prepAdvice(recipe: Recipe, days: number[]): PrepAdvice {
  if (!days.length) return { status: 'ok', fridge: [], freeze: [] }
  const first = days[0]
  const fridge = days.filter((d) => d - first + 1 <= recipe.storage.fridgeDays)
  const rest = days.filter((d) => !fridge.includes(d))
  if (!rest.length) return { status: 'ok', fridge, freeze: [] }
  if (recipe.storage.freezes) return { status: 'freeze', fridge, freeze: rest }
  return { status: 'bad', fridge, freeze: [] }
}

/** Lunch recipes that can be packed ahead at all (not ones best made fresh). */
export function prepCandidates(recipes: Recipe[], profiles: string[]): Recipe[] {
  return candidatesFor(recipes, 'lunch', profiles).filter((r) => r.storage.fridgeDays >= 1)
}

/** Picks a lunch to prep, one that keeps for all its days when there is any. */
export function pickPrep(recipes: Recipe[], days: number[], kinds: string[], usage: Map<string, number>, rng: Rng, exclude?: string | null, prefs?: Prefs) {
  const pool = prepCandidates(recipes, kinds)
  const holds = pool.filter((r) => prepAdvice(r, days).status !== 'bad' && !prefs?.disliked?.includes(r.id))
  return pickFrom(holds.length ? holds : pool, usage, rng, exclude, prefs)
}

export function usageOf(plan: WeekPlan): Map<string, number> {
  const usage = new Map<string, number>()
  const add = (id: string | null | undefined) => id && usage.set(id, (usage.get(id) ?? 0) + 1)
  for (const day of plan.days) {
    if (!day.enabled) continue
    for (const m of WEEK_MEALS) if (!prepOf(m)) add(day.meals[m]?.recipeId)
  }
  for (const key of PREP_KEYS) add(plan.prep?.[key]?.recipeId)
  return usage
}

/** A week with nothing planned. */
export function emptyPlan(usual: UsualServings): WeekPlan {
  return {
    createdAt: new Date().toISOString(),
    people: usual.dinner,
    days: Array.from({ length: 7 }, () => ({ enabled: false, profiles: [], meals: {} })),
  }
}

/** Changes one slot; undefined takes it off the day. */
function updateSlot(plan: WeekPlan, dayIndex: number, meal: WeekMeal, slot: PlannedMeal | undefined): WeekPlan {
  return {
    ...plan,
    days: plan.days.map((d, i) => {
      if (i !== dayIndex) return d
      const meals = { ...(d.enabled ? d.meals : {}), [meal]: slot }
      if (!slot) delete meals[meal]
      return { ...d, enabled: Object.keys(meals).length > 0, meals }
    }),
  }
}

/** Only written when there are any, to keep saved weeks small. */
const withKinds = (kinds?: string[]) => (kinds?.length ? { kinds } : {})

/** Puts a recipe on a prep and on every lunch it covers. */
export function setPrep(plan: WeekPlan, key: PrepKey, recipeId: string | null, kinds?: string[]): WeekPlan {
  const slot = prepSlot(key)
  return {
    ...plan,
    prep: { ...plan.prep, [key]: { recipeId, ...withKinds(kinds) } },
    days: plan.days.map((d) => (d.meals[slot] ? { ...d, meals: { ...d.meals, [slot]: { ...d.meals[slot], recipeId } } } : d)),
  }
}

/**
 * Puts a recipe on a day's meal, adding the meal or replacing what's there (its
 * servings stay). On a lunch prep it becomes the whole prep's recipe.
 */
export function placeMeal(plan: WeekPlan, dayIndex: number, meal: WeekMeal, recipeId: string, servings: number, kinds?: string[]): WeekPlan {
  const day = plan.days[dayIndex]
  const old = day.enabled ? day.meals[meal] : undefined
  const key = prepOf(meal)
  const placed = { recipeId, servings: old?.recipeId ? slotServings(plan, old) : servings, ...(key ? {} : withKinds(kinds)) }
  const next = updateSlot(plan, dayIndex, meal, placed)
  return key ? setPrep(next, key, recipeId, kinds) : next
}

/** Puts the person's own words on a meal instead of a recipe. Nothing goes on the shopping list for it. */
export function placeText(plan: WeekPlan, dayIndex: number, meal: 'breakfast' | 'lunch' | 'dinner', text: string): WeekPlan {
  return updateSlot(plan, dayIndex, meal, { recipeId: null, text })
}

/** Takes a meal off a day. A prep that loses its last day goes too. */
export function removeMeal(plan: WeekPlan, dayIndex: number, meal: WeekMeal): WeekPlan {
  const next = updateSlot(plan, dayIndex, meal, undefined)
  const key = prepOf(meal)
  return key && !prepDays(next.days, key).length ? clearPrep(next, key) : next
}

export function setServings(plan: WeekPlan, dayIndex: number, meal: WeekMeal, servings: number): WeekPlan {
  const slot = plan.days[dayIndex].meals[meal]
  return slot ? updateSlot(plan, dayIndex, meal, { ...slot, servings }) : plan
}

/** Puts a prep on a day or takes it off. The prep keeps its recipe without any days, so days can be changed freely. */
export function togglePrepDay(plan: WeekPlan, key: PrepKey, dayIndex: number, servings: number): WeekPlan {
  const slot = prepSlot(key)
  const on = prepDays(plan.days, key).includes(dayIndex)
  return updateSlot(plan, dayIndex, slot, on ? undefined : { recipeId: plan.prep?.[key]?.recipeId ?? null, servings })
}

/** Takes a prep off the week altogether. */
export function clearPrep(plan: WeekPlan, key: PrepKey): WeekPlan {
  const off = prepDays(plan.days, key).reduce((p, di) => updateSlot(p, di, prepSlot(key), undefined), plan)
  const prep = { ...off.prep }
  delete prep[key]
  return { ...off, prep }
}

/** Swaps a meal for a different random recipe of the same kind. */
export function rerollSlot(recipes: Recipe[], plan: WeekPlan, dayIndex: number, meal: WeekMeal, rng: Rng = Math.random, prefs?: Prefs): WeekPlan {
  const slot = plan.days[dayIndex].meals[meal]
  if (!slot || prepOf(meal)) return plan
  const usage = usageOf(plan)
  if (slot.recipeId) usage.set(slot.recipeId, (usage.get(slot.recipeId) ?? 1) - 1)
  const recipeId = pickRecipe(recipes, meal, slot.kinds ?? [], usage, rng, slot.recipeId, prefs)
  return recipeId ? updateSlot(plan, dayIndex, meal, { ...slot, recipeId }) : plan
}

export interface Spot {
  day: number
  meal: 'breakfast' | 'dinner'
}

/** The chosen meals and days that have nothing planned. */
export function emptySpots(plan: WeekPlan, meals: Spot['meal'][], days: number[]): Spot[] {
  return days.flatMap((day) => meals.filter((m) => !plan.days[day].enabled || !plan.days[day].meals[m]).map((meal) => ({ day, meal })))
}

/** Fills empty spots with random recipes of the chosen kinds. Nothing already planned changes. */
export function fillSpots(recipes: Recipe[], plan: WeekPlan, spots: Spot[], kinds: string[], usual: UsualServings, rng: Rng = Math.random, prefs?: Prefs): WeekPlan {
  let next = plan
  for (const { day, meal } of spots) {
    const id = pickRecipe(recipes, meal, kinds, usageOf(next), rng, null, prefs)
    if (id) next = placeMeal(next, day, meal, id, usual[meal], kinds)
  }
  return next
}

/**
 * A new week with the same days, meals, servings and kinds of food, and recipes
 * that weren't in the old one as long as there are enough. Typed meals belong to
 * the old week, so their spots start empty. Fresh lunches and snacks from older
 * versions aren't carried over.
 */
export function newRecipes(recipes: Recipe[], plan: WeekPlan, rng: Rng = Math.random, prefs?: Prefs): WeekPlan {
  const usage = usageOf(plan)
  const count = (id: string | null) => id && usage.set(id, (usage.get(id) ?? 0) + 1)
  const prep: NonNullable<WeekPlan['prep']> = {}
  for (const key of PREP_KEYS) {
    const old = plan.prep?.[key]
    const covered = prepDays(plan.days, key)
    if (!old || !covered.length) continue
    prep[key] = { ...old, recipeId: pickPrep(recipes, covered, old.kinds ?? [], usage, rng, old.recipeId, prefs) ?? old.recipeId }
    count(prep[key].recipeId)
  }
  const days = plan.days.map((d) => {
    const meals: DayPlan['meals'] = {}
    for (const m of ['breakfast', 'prepA', 'prepB', 'dinner'] as const) {
      const slot = d.enabled ? d.meals[m] : undefined
      if (!slot || slot.text) continue
      const key = prepOf(m)
      const recipeId = key ? (prep[key]?.recipeId ?? null) : (pickRecipe(recipes, m, slot.kinds ?? [], usage, rng, slot.recipeId, prefs) ?? slot.recipeId)
      if (!key) count(recipeId)
      meals[m] = { ...slot, recipeId }
    }
    return { enabled: Object.keys(meals).length > 0, profiles: [], meals }
  })
  return { createdAt: new Date().toISOString(), people: plan.people, days, prep }
}

/** Total servings a prep makes: each of its days' servings added up. */
export function prepServings(plan: WeekPlan, key: PrepKey): number {
  return prepDays(plan.days, key).reduce((sum, di) => sum + slotServings(plan, plan.days[di].meals[prepSlot(key)]!), 0)
}

/**
 * What cooking one planned meal really makes, in the same half-batch steps as the shopping list:
 * a dinner planned for 5 of a recipe that serves 4 is one and a half batches, 6 servings.
 */
export function plannedAmount(plan: WeekPlan, dayIndex: number, meal: WeekMeal, recipe: Recipe): { planned: number; makes: number } {
  const slot = plan.days[dayIndex].meals[meal]
  const key = prepOf(meal)
  const planned = key ? prepServings(plan, key) : slot ? slotServings(plan, slot) : recipe.servings
  return { planned, makes: batchesFor(recipe, planned) * recipe.servings }
}

export interface Cook {
  recipe: Recipe
  /** Batches to make each time it's cooked. */
  batches: number
  /** Servings each time. */
  servings: number
  /** How many separate times it's cooked this week (a prep is cooked once). */
  times: number
  servedAt: { day: number; meal: WeekMeal }[]
  prep?: PrepKey
}

/**
 * The week's cooking, in week order: each prep once, and each other recipe
 * once per serving size (a recipe served twice for 4 is one entry, cooked twice).
 */
export function plannedRecipes(plan: WeekPlan, getRecipe: (id: string) => Recipe | undefined): Cook[] {
  const out = new Map<string, Cook>()
  plan.days.forEach((day, di) => {
    if (!day.enabled) return
    for (const meal of WEEK_MEALS) {
      const slot = day.meals[meal]
      const prep = prepOf(meal)
      const recipe = slot?.recipeId ? getRecipe(slot.recipeId) : undefined
      if (!slot || !recipe) continue
      const servings = prep ? prepServings(plan, prep) : slotServings(plan, slot)
      const key = prep ? `prep:${prep}` : `${recipe.id}:${servings}`
      const entry = out.get(key) ?? { recipe, servings, batches: batchesFor(recipe, servings), times: 0, servedAt: [], prep }
      if (!prep || entry.times === 0) entry.times++
      entry.servedAt.push({ day: di, meal })
      out.set(key, entry)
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

/** A day's meals that move with it when it's dragged: all but the prepped lunches, which stay on their weekdays. */
const splitMeals = (meals: DayPlan['meals']) => {
  const pick = (prepped: boolean) => Object.fromEntries(WEEK_MEALS.filter((m) => meals[m] && !!prepOf(m) === prepped).map((m) => [m, meals[m]])) as DayPlan['meals']
  return { moves: pick(false), stays: pick(true) }
}

/**
 * Drops one day onto another: the two trade their meals, planned or
 * not. Prepped lunches stay on the weekdays chosen for them.
 */
export function moveDay(plan: WeekPlan, from: number, to: number): WeekPlan {
  if (from === to) return plan
  const take = (target: DayPlan, src: DayPlan): DayPlan => {
    const { moves } = splitMeals(src.enabled ? src.meals : {})
    const { stays } = splitMeals(target.enabled ? target.meals : {})
    const meals = { ...moves, ...stays }
    return { enabled: Object.keys(meals).length > 0, profiles: [], meals }
  }
  const days = [...plan.days]
  days[to] = take(plan.days[to], plan.days[from])
  days[from] = take(plan.days[from], plan.days[to])
  return { ...plan, days }
}

/** What versions with a week setup saved about servings. */
export interface OldSettings {
  people?: number
  prepPeople?: number
  servings?: { breakfast?: number; prepA?: number; dinner?: number }
}

/** The usual servings to start from: what the old week setup had, if there was one. */
export function usualFrom(old: OldSettings | null): UsualServings {
  const people = old?.people ?? 4
  return {
    breakfast: old?.servings?.breakfast ?? people,
    lunch: old?.servings?.prepA ?? old?.prepPeople ?? 2,
    dinner: old?.servings?.dinner ?? people,
  }
}

/**
 * Reads a saved week, older kinds included: a lunch that came from a prep moves
 * to that prep's own slot, meals nothing matched become empty, and locks go.
 */
export function readPlan(saved: WeekPlan | null): WeekPlan | null {
  type OldSlot = PlannedMeal & { prep?: PrepKey; locked?: boolean }
  type OldPlan = WeekPlan & { locked?: boolean }
  const slots = (d: DayPlan) => Object.entries(d.meals) as [WeekMeal, OldSlot][]
  const isOld = (x: OldSlot | undefined) => !!x && ((!x.recipeId && !x.text) || 'locked' in x || !!x.prep)
  if (!saved) return null
  const old = 'locked' in saved || saved.days.some((d) => slots(d).some(([, x]) => isOld(x))) || PREP_KEYS.some((k) => isOld(saved.prep?.[k]))
  if (!old) return saved
  const { locked: _, prep: oldPrep, ...rest } = saved as OldPlan
  const days = saved.days.map((d) => {
    const meals: DayPlan['meals'] = {}
    if (d.enabled)
      for (const [m, { prep, locked: _, ...slot }] of slots(d)) if (slot.recipeId || slot.text) meals[prep ? prepSlot(prep) : m] = slot
    return { ...d, enabled: Object.keys(meals).length > 0, meals }
  })
  const prep: NonNullable<WeekPlan['prep']> = {}
  for (const k of PREP_KEYS) {
    const batch = oldPrep?.[k]
    if (batch?.recipeId) prep[k] = { recipeId: batch.recipeId, ...withKinds(batch.kinds) }
  }
  return { ...rest, days, prep }
}
