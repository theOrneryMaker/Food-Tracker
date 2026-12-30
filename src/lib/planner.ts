import type { DayPlan, DaySettings, PlanSettings, PlannableMeal, PlannedMeal, PrepKey, Recipe, WeekPlan } from '../types'
import { PLANNABLE_MEALS, PREP_KEYS } from '../types'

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
  meal: PlannableMeal,
  profiles: string[],
  usage: Map<string, number>,
  rng: Rng,
  exclude?: string | null,
  prefs?: Prefs,
): string | null {
  return pickFrom(candidatesFor(recipes, meal, profiles), usage, rng, exclude, prefs)
}

/** Servings for a meal on a day in the setup. */
export function servingsFor(settings: PlanSettings, dayIndex: number, meal: PlannableMeal): number {
  return settings.days[dayIndex].servings?.[meal] ?? settings.people
}

export const slotServings = (plan: WeekPlan, slot: PlannedMeal) => slot.servings ?? plan.people

export const DEFAULT_PREP_PEOPLE = 2

/** Days (Monday = 0) whose lunch comes from a prep, in the setup or in a plan. */
export function prepDays(days: (DaySettings | DayPlan)[], key: PrepKey): number[] {
  const isPrep = (d: DaySettings | DayPlan) =>
    d.enabled && (Array.isArray(d.meals) ? (d as DaySettings).prep === key : (d as DayPlan).meals.lunch?.prep === key)
  return days.map((d, i) => (isPrep(d) ? i : -1)).filter((i) => i >= 0)
}

/** Drops a meal from a day; a day left with nothing to plan is switched off. */
function withoutMeal(d: DaySettings, meal: PlannableMeal): DaySettings {
  const meals = d.meals.filter((m) => m !== meal)
  const next = { ...d, meals, prep: meal === 'lunch' ? null : d.prep }
  return { ...next, enabled: d.enabled && (meals.length > 0 || !!next.prep) }
}

const editDay = (settings: PlanSettings, di: number, edit: (d: DaySettings) => DaySettings): PlanSettings => ({
  ...settings,
  days: settings.days.map((d, i) => (i === di ? edit(d) : d)),
})

/**
 * Puts a day's lunch on a prep, or takes it off. Only lunch changes: a day that
 * wasn't planned becomes a lunch-only day, without its old dinner coming back.
 */
export function togglePrepDay(settings: PlanSettings, di: number, key: PrepKey): PlanSettings {
  return editDay(settings, di, (d) => {
    if (!d.enabled) return { ...d, enabled: true, prep: key, meals: ['lunch'] }
    if (d.prep === key) return withoutMeal(d, 'lunch')
    return { ...d, prep: key, meals: d.meals.includes('lunch') ? d.meals : [...d.meals, 'lunch'] }
  })
}

/** Days (Monday = 0) with a dinner in the setup. */
export const dinnerDays = (days: DaySettings[]): number[] =>
  days.map((d, i) => (d.enabled && d.meals.includes('dinner') ? i : -1)).filter((i) => i >= 0)

/** Adds or removes a day's dinner, leaving its other meals and prep alone. */
export function toggleDinnerDay(settings: PlanSettings, di: number): PlanSettings {
  return editDay(settings, di, (d) => {
    if (!d.enabled) return { ...d, enabled: true, prep: null, meals: ['dinner'] }
    if (d.meals.includes('dinner')) return withoutMeal(d, 'dinner')
    return { ...d, meals: [...d.meals, 'dinner'] }
  })
}

/** What "Every day" shows: a meal is on when any planned day has it (prepped lunches aside). */
export function everyDayTemplate(settings: PlanSettings): DaySettings {
  const planned = settings.days.filter((d) => d.enabled)
  const meals = PLANNABLE_MEALS.filter((m) => planned.some((d) => d.meals.includes(m) && !(m === 'lunch' && d.prep)))
  return { ...(planned[0] ?? settings.days[0]), meals, prep: null }
}

/**
 * Copies an "Every day" edit to all planned days. Only what was changed is
 * copied, so days with different meals keep them. Prepped lunches stay.
 */
export function applyToEveryDay(settings: PlanSettings, before: DaySettings, after: DaySettings): PlanSettings {
  const added = after.meals.filter((m) => !before.meals.includes(m))
  const removed = before.meals.filter((m) => !after.meals.includes(m))
  return {
    ...settings,
    days: settings.days.map((d) => {
      if (!d.enabled) return d
      return {
        ...d,
        meals: PLANNABLE_MEALS.filter((m) => added.includes(m) || (d.meals.includes(m) && (!removed.includes(m) || (m === 'lunch' && !!d.prep)))),
        profiles: after.profiles === before.profiles ? d.profiles : after.profiles,
        servings: after.servings === before.servings ? d.servings : after.servings,
      }
    }),
  }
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

/** Every profile on any of the prep's days must match. */
function prepProfiles(days: { profiles: string[] }[], dayIdx: number[]): string[] {
  return [...new Set(dayIdx.flatMap((i) => days[i].profiles))]
}

function pickPrep(recipes: Recipe[], days: { profiles: string[] }[], dayIdx: number[], usage: Map<string, number>, rng: Rng, exclude: string | null, prefs?: Prefs) {
  const pool = prepCandidates(recipes, prepProfiles(days, dayIdx))
  const holds = pool.filter((r) => prepAdvice(r, dayIdx).status !== 'bad' && !prefs?.disliked?.includes(r.id))
  return pickFrom(holds.length ? holds : pool, usage, rng, exclude, prefs)
}

export function usageOf(plan: WeekPlan): Map<string, number> {
  const usage = new Map<string, number>()
  const add = (id: string | null | undefined) => id && usage.set(id, (usage.get(id) ?? 0) + 1)
  for (const day of plan.days) {
    if (!day.enabled) continue
    for (const m of Object.values(day.meals)) if (!m?.prep) add(m?.recipeId)
  }
  for (const key of PREP_KEYS) if (prepDays(plan.days, key).length) add(plan.prep?.[key]?.recipeId)
  return usage
}

/**
 * Builds a new week. Meals and preps locked in `previous` stay put when their
 * day and meal are still being planned; everything else is picked fresh.
 */
export function generatePlan(
  recipes: Recipe[],
  settings: PlanSettings,
  rng: Rng = Math.random,
  previous?: WeekPlan | null,
  prefs?: Prefs,
): WeekPlan {
  const usage = new Map<string, number>()
  const count = (id: string | null) => id && usage.set(id, (usage.get(id) ?? 0) + 1)
  const planned = (d: DaySettings, meal: PlannableMeal) => d.enabled && d.meals.includes(meal) && !(meal === 'lunch' && d.prep)
  const kept = (di: number, meal: PlannableMeal) => {
    const slot = previous?.days[di]?.meals[meal]
    return planned(settings.days[di], meal) && slot?.locked && !slot.prep && slot.recipeId ? slot : null
  }
  settings.days.forEach((_, di) => {
    for (const meal of PLANNABLE_MEALS) count(kept(di, meal)?.recipeId ?? null)
  })

  const prep: NonNullable<WeekPlan['prep']> = {}
  for (const key of PREP_KEYS) {
    const dayIdx = prepDays(settings.days, key)
    if (!dayIdx.length) continue
    const prev = previous?.prep?.[key]
    if (prev?.locked && prev.recipeId) prep[key] = { ...prev }
    else prep[key] = { recipeId: pickPrep(recipes, settings.days, dayIdx, usage, rng, null, prefs) }
    count(prep[key].recipeId)
  }
  const prepPeople = settings.prepPeople ?? DEFAULT_PREP_PEOPLE

  const days = settings.days.map((d: DaySettings, di) => {
    const meals: DayPlan['meals'] = {}
    if (d.enabled) {
      for (const meal of PLANNABLE_MEALS) {
        if (meal === 'lunch' && d.prep) {
          meals.lunch = { recipeId: prep[d.prep]?.recipeId ?? null, prep: d.prep, servings: prepPeople }
          continue
        }
        if (!planned(d, meal)) continue
        const servings = servingsFor(settings, di, meal)
        const k = kept(di, meal)
        if (k) {
          meals[meal] = { ...k, servings }
          continue
        }
        const recipeId = pickRecipe(recipes, meal, d.profiles, usage, rng, null, prefs)
        count(recipeId)
        meals[meal] = { recipeId, servings }
      }
    }
    return { enabled: d.enabled, profiles: [...d.profiles], meals }
  })
  return { createdAt: new Date().toISOString(), people: settings.people, days, ...(Object.keys(prep).length ? { prep } : {}) }
}

/** Swap one slot for a different random recipe that fits the same day. */
export function rerollSlot(
  recipes: Recipe[],
  plan: WeekPlan,
  dayIndex: number,
  meal: PlannableMeal,
  rng: Rng = Math.random,
  prefs?: Prefs,
): WeekPlan {
  const day = plan.days[dayIndex]
  if (day.meals[meal]?.prep) return rerollPrep(recipes, plan, day.meals[meal]!.prep!, rng, prefs)
  const current = day.meals[meal]?.recipeId ?? null
  const usage = usageOf(plan)
  if (current) usage.set(current, (usage.get(current) ?? 1) - 1)
  const recipeId = pickRecipe(recipes, meal, day.profiles, usage, rng, current, prefs)
  return setSlot(plan, dayIndex, meal, recipeId)
}

export function setSlot(plan: WeekPlan, dayIndex: number, meal: PlannableMeal, recipeId: string | null): WeekPlan {
  const slot = plan.days[dayIndex].meals[meal]
  if (slot?.prep) return setPrep(plan, slot.prep, recipeId)
  return updateSlot(plan, dayIndex, meal, { ...slot, recipeId, locked: false })
}

export function toggleSlotLock(plan: WeekPlan, dayIndex: number, meal: PlannableMeal): WeekPlan {
  const slot = plan.days[dayIndex].meals[meal]
  if (!slot) return plan
  if (slot.prep) return togglePrepLock(plan, slot.prep)
  return updateSlot(plan, dayIndex, meal, { ...slot, locked: !slot.locked })
}

function updateSlot(plan: WeekPlan, dayIndex: number, meal: PlannableMeal, slot: PlannedMeal): WeekPlan {
  return {
    ...plan,
    days: plan.days.map((d, i) => (i === dayIndex ? { ...d, meals: { ...d.meals, [meal]: slot } } : d)),
  }
}

/** Puts a recipe on a prep and on every lunch it covers. */
export function setPrep(plan: WeekPlan, key: PrepKey, recipeId: string | null, locked = false): WeekPlan {
  return {
    ...plan,
    prep: { ...plan.prep, [key]: { recipeId, locked } },
    days: plan.days.map((d) =>
      d.meals.lunch?.prep === key ? { ...d, meals: { ...d.meals, lunch: { ...d.meals.lunch, recipeId } } } : d,
    ),
  }
}

export function togglePrepLock(plan: WeekPlan, key: PrepKey): WeekPlan {
  const batch = plan.prep?.[key]
  if (!batch) return plan
  return { ...plan, prep: { ...plan.prep, [key]: { ...batch, locked: !batch.locked } } }
}

export function rerollPrep(recipes: Recipe[], plan: WeekPlan, key: PrepKey, rng: Rng = Math.random, prefs?: Prefs): WeekPlan {
  const current = plan.prep?.[key]?.recipeId ?? null
  const usage = usageOf(plan)
  if (current) usage.set(current, (usage.get(current) ?? 1) - 1)
  return setPrep(plan, key, pickPrep(recipes, plan.days, prepDays(plan.days, key), usage, rng, current, prefs))
}

/** Total servings a prep makes: its people times its days. */
export function prepServings(plan: WeekPlan, key: PrepKey): number {
  return plan.days.reduce((sum, d) => (d.enabled && d.meals.lunch?.prep === key ? sum + slotServings(plan, d.meals.lunch) : sum), 0)
}

export interface Cook {
  recipe: Recipe
  /** Batches to make each time it's cooked. */
  batches: number
  /** Servings each time. */
  servings: number
  /** How many separate times it's cooked this week (a prep is cooked once). */
  times: number
  servedAt: { day: number; meal: PlannableMeal }[]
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
    for (const meal of PLANNABLE_MEALS) {
      const slot = day.meals[meal]
      const recipe = slot?.recipeId ? getRecipe(slot.recipeId) : undefined
      if (!slot || !recipe) continue
      const servings = slot.prep ? prepServings(plan, slot.prep) : slotServings(plan, slot)
      const key = slot.prep ? `prep:${slot.prep}` : `${recipe.id}:${servings}`
      const entry = out.get(key) ?? { recipe, servings, batches: batchesFor(recipe, servings), times: 0, servedAt: [], prep: slot.prep }
      if (!slot.prep || entry.times === 0) entry.times++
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

/**
 * Drops one day onto another: the two trade their meals and food profiles,
 * planned or not. Prepped lunches stay on the weekdays chosen in the setup.
 */
export function moveDay(plan: WeekPlan, from: number, to: number): WeekPlan {
  if (from === to) return plan
  const movable = (d: DayPlan) => {
    const meals = Object.fromEntries(Object.entries(d.meals).filter(([, slot]) => d.enabled && !slot?.prep)) as DayPlan['meals']
    return { profiles: d.profiles, meals, planned: Object.keys(meals).length > 0 }
  }
  const take = (target: DayPlan, src: DayPlan): DayPlan => {
    const c = movable(src)
    const prep = target.enabled && target.meals.lunch?.prep ? target.meals.lunch : undefined
    return {
      enabled: c.planned || !!prep,
      profiles: c.planned ? c.profiles : target.profiles,
      meals: { ...c.meals, ...(prep ? { lunch: prep } : {}) },
    }
  }
  const days = [...plan.days]
  days[to] = take(plan.days[to], plan.days[from])
  days[from] = take(plan.days[from], plan.days[to])
  return { ...plan, days }
}

/** A week with nothing planned yet, for placing recipes by hand before generating. */
export function emptyPlan(settings: PlanSettings): WeekPlan {
  return {
    createdAt: new Date().toISOString(),
    people: settings.people,
    days: settings.days.map((d) => ({ enabled: false, profiles: [...d.profiles], meals: {} })),
  }
}

/**
 * Puts a recipe on a day's meal and locks it (from the recipe list). A prepped
 * lunch takes it for the whole prep. The setup gains that day and meal if it
 * didn't have them, so generating a new week keeps it.
 */
export function placeRecipe(
  plan: WeekPlan | null,
  settings: PlanSettings,
  dayIndex: number,
  meal: PlannableMeal,
  recipeId: string,
): { plan: WeekPlan; settings: PlanSettings } {
  const base = plan ?? emptyPlan(settings)
  const sd = settings.days[dayIndex]
  const daySettings: DaySettings = !sd.enabled
    ? { ...sd, enabled: true, meals: [meal], prep: null }
    : sd.meals.includes(meal) || (meal === 'lunch' && sd.prep)
      ? sd
      : { ...sd, meals: PLANNABLE_MEALS.filter((m) => m === meal || sd.meals.includes(m)) }
  const nextSettings = daySettings === sd ? settings : { ...settings, days: settings.days.map((d, i) => (i === dayIndex ? daySettings : d)) }

  const day = base.days[dayIndex]
  const slot = day.enabled ? day.meals[meal] : undefined
  if (slot?.prep) return { plan: setPrep(base, slot.prep, recipeId, true), settings: nextSettings }
  const placed: PlannedMeal = { recipeId, locked: true, servings: slot?.servings ?? servingsFor(nextSettings, dayIndex, meal) }
  const nextDay: DayPlan = day.enabled
    ? { ...day, meals: { ...day.meals, [meal]: placed } }
    : { enabled: true, profiles: [...daySettings.profiles], meals: { [meal]: placed } }
  return { plan: { ...base, days: base.days.map((d, i) => (i === dayIndex ? nextDay : d)) }, settings: nextSettings }
}
