import type { DayPlan, DaySettings, MealType, PlanSettings, PlannableMeal, PlannedMeal, PrepKey, Recipe, WeekMeal, WeekPlan } from '../types'
import { PLANNABLE_MEALS, PREP_KEYS, WEEK_MEALS, mealTypeOf, prepOf, prepSlot } from '../types'

export type Rng = () => number

export function defaultSettings(): PlanSettings {
  return {
    servings: { breakfast: 4, prepA: 2, prepB: 2, dinner: 4 },
    days: Array.from({ length: 7 }, () => ({ meals: ['dinner'] as PlannableMeal[], profiles: [] })),
  }
}

/** Recipes that can fill a meal slot on a day with the given profiles (all must match). */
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

/** Servings for a meal on a day in the setup. */
export function servingsFor(settings: PlanSettings, dayIndex: number, meal: PlannableMeal): number {
  return settings.days[dayIndex].servings?.[meal] ?? settings.servings[meal]
}

export const slotServings = (plan: WeekPlan, slot: PlannedMeal) => slot.servings ?? plan.people

/** Days (Monday = 0) a prep covers, in the setup or in a plan. */
export function prepDays(days: (DaySettings | DayPlan)[], key: PrepKey): number[] {
  const slot = prepSlot(key)
  const has = (d: DaySettings | DayPlan) => ('enabled' in d ? d.enabled && !!d.meals[slot] : d.meals.includes(slot))
  return days.map((d, i) => (has(d) ? i : -1)).filter((i) => i >= 0)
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
export function prepProfiles(days: { profiles: string[] }[], dayIdx: number[]): string[] {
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
    for (const m of WEEK_MEALS) if (!prepOf(m)) add(day.meals[m]?.recipeId)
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
  const kept = (di: number, meal: PlannableMeal) => {
    const slot = previous?.days[di]?.meals[meal]
    return settings.days[di].meals.includes(meal) && !prepOf(meal) && slot?.locked && slot.recipeId ? slot : null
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

  const days = settings.days.map((d: DaySettings, di) => {
    const meals: DayPlan['meals'] = {}
    for (const meal of PLANNABLE_MEALS) {
      if (!d.meals.includes(meal)) continue
      const servings = servingsFor(settings, di, meal)
      const key = prepOf(meal)
      const k = kept(di, meal)
      if (key) meals[meal] = { recipeId: prep[key]?.recipeId ?? null, servings }
      else if (k) meals[meal] = { ...k, servings }
      else {
        const recipeId = pickRecipe(recipes, meal, d.profiles, usage, rng, null, prefs)
        count(recipeId)
        meals[meal] = { recipeId, servings }
      }
    }
    return { enabled: d.meals.length > 0, profiles: [...d.profiles], meals }
  })
  return { createdAt: new Date().toISOString(), people: settings.servings.dinner, days, ...(Object.keys(prep).length ? { prep } : {}) }
}

/** Swap one slot for a different random recipe that fits the same day. */
export function rerollSlot(
  recipes: Recipe[],
  plan: WeekPlan,
  dayIndex: number,
  meal: WeekMeal,
  rng: Rng = Math.random,
  prefs?: Prefs,
): WeekPlan {
  const day = plan.days[dayIndex]
  const key = prepOf(meal)
  if (key) return rerollPrep(recipes, plan, key, rng, prefs)
  const current = day.meals[meal]?.recipeId ?? null
  const usage = usageOf(plan)
  if (current) usage.set(current, (usage.get(current) ?? 1) - 1)
  const recipeId = pickRecipe(recipes, meal, day.profiles, usage, rng, current, prefs)
  return setSlot(plan, dayIndex, meal, recipeId)
}

export function setSlot(plan: WeekPlan, dayIndex: number, meal: WeekMeal, recipeId: string | null): WeekPlan {
  const key = prepOf(meal)
  if (key) return setPrep(plan, key, recipeId)
  const slot = plan.days[dayIndex].meals[meal]
  return updateSlot(plan, dayIndex, meal, { ...slot, recipeId, locked: false })
}

export function toggleSlotLock(plan: WeekPlan, dayIndex: number, meal: WeekMeal): WeekPlan {
  const slot = plan.days[dayIndex].meals[meal]
  if (!slot) return plan
  const key = prepOf(meal)
  if (key) return togglePrepLock(plan, key)
  return updateSlot(plan, dayIndex, meal, { ...slot, locked: !slot.locked })
}

function updateSlot(plan: WeekPlan, dayIndex: number, meal: WeekMeal, slot: PlannedMeal): WeekPlan {
  return {
    ...plan,
    days: plan.days.map((d, i) => (i === dayIndex ? { ...d, meals: { ...d.meals, [meal]: slot } } : d)),
  }
}

/** Puts a recipe on a prep and on every lunch it covers. */
export function setPrep(plan: WeekPlan, key: PrepKey, recipeId: string | null, locked = false): WeekPlan {
  const slot = prepSlot(key)
  return {
    ...plan,
    prep: { ...plan.prep, [key]: { recipeId, locked } },
    days: plan.days.map((d) =>
      d.meals[slot] ? { ...d, meals: { ...d.meals, [slot]: { ...d.meals[slot], recipeId } } } : d,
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

/** Total servings a prep makes: each of its days' servings added up. */
export function prepServings(plan: WeekPlan, key: PrepKey): number {
  return prepDays(plan.days, key).reduce((sum, di) => sum + slotServings(plan, plan.days[di].meals[prepSlot(key)]!), 0)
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
 * Drops one day onto another: the two trade their meals and food profiles,
 * planned or not. Prepped lunches stay on the weekdays chosen in the setup.
 */
export function moveDay(plan: WeekPlan, from: number, to: number): WeekPlan {
  if (from === to) return plan
  const take = (target: DayPlan, src: DayPlan): DayPlan => {
    const { moves } = splitMeals(src.enabled ? src.meals : {})
    const { stays } = splitMeals(target.enabled ? target.meals : {})
    const planned = Object.keys(moves).length > 0
    return {
      enabled: planned || Object.keys(stays).length > 0,
      profiles: planned ? src.profiles : target.profiles,
      meals: { ...moves, ...stays },
    }
  }
  const days = [...plan.days]
  days[to] = take(plan.days[to], plan.days[from])
  days[from] = take(plan.days[from], plan.days[to])
  return { ...plan, days }
}

/** The same trade in the setup, so its checkboxes keep matching the week. */
export function moveSetupDay(settings: PlanSettings, from: number, to: number): PlanSettings {
  if (from === to) return settings
  const take = (target: DaySettings, src: DaySettings): DaySettings => {
    const from = (d: DaySettings, prepped: boolean) => PLANNABLE_MEALS.filter((m) => d.meals.includes(m) && !!prepOf(m) === prepped)
    const moves = from(src, false)
    const servings: DaySettings['servings'] = {}
    for (const m of PLANNABLE_MEALS) {
      const n = (prepOf(m) ? target : src).servings?.[m]
      if (n !== undefined) servings[m] = n
    }
    return { meals: inOrder([...moves, ...from(target, true)]), profiles: moves.length ? src.profiles : target.profiles, servings }
  }
  const days = [...settings.days]
  days[to] = take(settings.days[to], settings.days[from])
  days[from] = take(settings.days[from], settings.days[to])
  return { ...settings, days }
}

const inOrder = (meals: PlannableMeal[]) => PLANNABLE_MEALS.filter((m) => meals.includes(m))

const editDay = (settings: PlanSettings, di: number, edit: (d: DaySettings) => DaySettings): PlanSettings => ({
  ...settings,
  days: settings.days.map((d, i) => (i === di ? edit(d) : d)),
})

/** Checks or clears one box. */
export function toggleMeal(settings: PlanSettings, di: number, meal: PlannableMeal): PlanSettings {
  return editDay(settings, di, (d) => ({ ...d, meals: d.meals.includes(meal) ? d.meals.filter((m) => m !== meal) : inOrder([...d.meals, meal]) }))
}

/** Checks a meal on every day, or clears it when every day already has it. */
export function toggleMealAllWeek(settings: PlanSettings, meal: PlannableMeal): PlanSettings {
  const all = settings.days.every((d) => d.meals.includes(meal))
  return { ...settings, days: settings.days.map((d) => ({ ...d, meals: inOrder(all ? d.meals.filter((m) => m !== meal) : [...d.meals, meal]) })) }
}

/** Servings for a meal on one day only; the meal's usual number clears the exception. */
export function setDayServings(settings: PlanSettings, di: number, meal: PlannableMeal, n: number): PlanSettings {
  return editDay(settings, di, (d) => {
    const servings = { ...d.servings, [meal]: n }
    if (n === settings.servings[meal]) delete servings[meal]
    return { ...d, servings }
  })
}

const sameProfiles = (a: { profiles: string[] }, b: { profiles: string[] }) =>
  a.profiles.length === b.profiles.length && a.profiles.every((p) => b.profiles.includes(p))

/**
 * Carries a setup change into the week already planned, touching only what
 * changed: a cleared box removes that meal, a checked one gets a recipe, and new
 * servings are applied. A new food profile swaps only that day's unlocked meals
 * that no longer fit. `earlier` is the week as it was when editing started, so
 * undoing a change brings the same recipe back.
 */
export function applySetupChange(
  recipes: Recipe[],
  plan: WeekPlan,
  before: PlanSettings,
  after: PlanSettings,
  rng: Rng = Math.random,
  prefs?: Prefs,
  earlier?: WeekPlan | null,
): WeekPlan {
  const cells = after.days.flatMap((_, di) => PLANNABLE_MEALS.map((meal) => ({ di, meal })))
  const on = (s: PlanSettings, di: number, meal: PlannableMeal) => s.days[di].meals.includes(meal)
  const newProfiles = after.days.map((d, di) => !sameProfiles(d, before.days[di]))
  const days = plan.days.map((d, di) => ({ profiles: newProfiles[di] ? [...after.days[di].profiles] : d.profiles, meals: d.enabled ? { ...d.meals } : {}, enabled: d.enabled }))
  const added: typeof cells = []
  for (const { di, meal } of cells) {
    const { meals } = days[di]
    if (on(before, di, meal) && !on(after, di, meal)) delete meals[meal]
    else if (!on(before, di, meal) && on(after, di, meal) && !meals[meal]) {
      meals[meal] = { recipeId: null, servings: servingsFor(after, di, meal) }
      added.push({ di, meal })
    } else if (meals[meal] && servingsFor(before, di, meal) !== servingsFor(after, di, meal)) meals[meal] = { ...meals[meal], servings: servingsFor(after, di, meal) }
  }
  for (const d of days) d.enabled = Object.keys(d.meals).length > 0

  const { prep: oldPrep, ...rest } = plan
  const prep = Object.fromEntries(PREP_KEYS.filter((k) => oldPrep?.[k] && prepDays(days, k).length).map((k) => [k, oldPrep![k]])) as NonNullable<WeekPlan['prep']>
  let next: WeekPlan = { ...rest, people: after.servings.dinner, days, ...(Object.keys(prep).length ? { prep } : {}) }

  // The day has the food profile it had when editing started, so what was there then still suits it.
  const asEarlier = (di: number) => !!earlier && sameProfiles(earlier.days[di], next.days[di])
  for (const { di, meal } of added) {
    if (prepOf(meal)) continue
    const was = asEarlier(di) ? earlier!.days[di].meals[meal] : undefined
    const recipeId = was?.recipeId ?? pickRecipe(recipes, meal, next.days[di].profiles, usageOf(next), rng, null, prefs)
    next = updateSlot(next, di, meal, { ...was, recipeId, servings: servingsFor(after, di, meal) })
  }
  for (const key of PREP_KEYS) {
    if (!added.some(({ meal }) => meal === prepSlot(key))) continue
    const batch = next.prep?.[key]?.recipeId ? next.prep[key] : prepDays(next.days, key).every(asEarlier) ? earlier?.prep?.[key] : undefined
    next = batch?.recipeId ? setPrep(next, key, batch.recipeId, batch.locked) : rerollPrep(recipes, next, key, rng, prefs)
  }

  newProfiles.forEach((changed, di) => {
    if (!changed) return
    for (const meal of WEEK_MEALS) {
      const slot = next.days[di].meals[meal]
      if (!slot || prepOf(meal) || slot.locked) continue
      const was = asEarlier(di) ? earlier!.days[di].meals[meal]?.recipeId : undefined
      if (was) next = updateSlot(next, di, meal, { ...slot, recipeId: was })
      else if (!candidatesFor(recipes, mealTypeOf(meal), next.days[di].profiles).some((r) => r.id === slot.recipeId)) next = rerollSlot(recipes, next, di, meal, rng, prefs)
    }
  })
  for (const key of PREP_KEYS) {
    const covered = prepDays(next.days, key)
    const batch = next.prep?.[key]
    if (!batch || batch.locked || !covered.some((di) => newProfiles[di])) continue
    const was = covered.every(asEarlier) ? earlier?.prep?.[key]?.recipeId : undefined
    if (was) next = setPrep(next, key, was)
    else if (!prepCandidates(recipes, prepProfiles(next.days, covered)).some((r) => r.id === batch.recipeId)) next = rerollPrep(recipes, next, key, rng, prefs)
  }
  return next
}

/** A week with nothing planned yet, for placing recipes by hand before generating. */
export function emptyPlan(settings: PlanSettings): WeekPlan {
  return {
    createdAt: new Date().toISOString(),
    people: settings.servings.dinner,
    days: settings.days.map((d) => ({ enabled: false, profiles: [...d.profiles], meals: {} })),
  }
}

/**
 * Puts a recipe on a day's meal and locks it (from the recipe list). On a lunch
 * prep it becomes the whole prep's recipe. The setup gains that day and meal if
 * it didn't have them, so generating a new week keeps it.
 */
export function placeRecipe(
  plan: WeekPlan | null,
  settings: PlanSettings,
  dayIndex: number,
  meal: PlannableMeal,
  recipeId: string,
): { plan: WeekPlan; settings: PlanSettings } {
  const base = plan ?? emptyPlan(settings)
  const nextSettings = settings.days[dayIndex].meals.includes(meal) ? settings : toggleMeal(settings, dayIndex, meal)
  const day = base.days[dayIndex]
  const meals = day.enabled ? day.meals : {}
  const key = prepOf(meal)
  const placed: PlannedMeal = { recipeId, servings: meals[meal]?.servings ?? servingsFor(nextSettings, dayIndex, meal), ...(key ? {} : { locked: true }) }
  const profiles = day.enabled ? day.profiles : [...nextSettings.days[dayIndex].profiles]
  const next: WeekPlan = { ...base, days: base.days.map((d, i) => (i === dayIndex ? { enabled: true, profiles, meals: { ...meals, [meal]: placed } } : d)) }
  return { plan: key ? setPrep(next, key, recipeId, true) : next, settings: nextSettings }
}

/** What the app saved before the setup became checkboxes (on this phone, or shared by a phone with an older version). */
interface OldDaySettings {
  enabled?: boolean
  meals: string[]
  profiles: string[]
  servings?: Record<string, number>
  prep?: PrepKey | null
}

/** Reads a saved setup, older kinds included. Fresh lunches and snacks are no longer planned, so they drop out. */
export function readSettings(saved: PlanSettings): PlanSettings {
  const old = saved as unknown as { people?: number; prepPeople?: number; servings?: PlanSettings['servings']; days: OldDaySettings[] }
  if (old.servings && !old.days.some((d) => 'enabled' in d || 'prep' in d)) return saved
  const people = old.people ?? 4
  const prepPeople = old.prepPeople ?? 2
  const servings = old.servings ?? { breakfast: people, prepA: prepPeople, prepB: prepPeople, dinner: people }
  return {
    servings,
    days: old.days.map((d) => {
      const meals = d.enabled === false ? [] : PLANNABLE_MEALS.filter((m) => d.meals.includes(m) || (!!d.prep && m === prepSlot(d.prep)))
      const own: DaySettings['servings'] = {}
      for (const m of PLANNABLE_MEALS) if (d.servings?.[m] && d.servings[m] !== servings[m]) own[m] = d.servings[m]
      return { meals, profiles: d.profiles, servings: own }
    }),
  }
}

/** Reads a saved week, older kinds included: a lunch that came from a prep moves to that prep's own slot. */
export function readPlan(saved: WeekPlan | null): WeekPlan | null {
  const oldPrep = (d: DayPlan) => (d.meals.lunch as (PlannedMeal & { prep?: PrepKey }) | undefined)?.prep
  if (!saved?.days.some(oldPrep)) return saved
  return {
    ...saved,
    days: saved.days.map((d) => {
      const key = oldPrep(d)
      if (!key) return d
      const { lunch, ...meals } = d.meals
      return { ...d, meals: { ...meals, [prepSlot(key)]: { recipeId: lunch!.recipeId, servings: lunch!.servings } } }
    }),
  }
}
