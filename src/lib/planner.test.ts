import { describe, expect, it } from 'vitest'
import { RECIPES, getRecipe } from './recipes'
import {
  batchesFor,
  candidatesFor,
  defaultSettings,
  generatePlan,
  plannedRecipes,
  prepAdvice,
  prepServings,
  rerollPrep,
  rerollSlot,
  setSlot,
  togglePrepLock,
  toggleSlotLock,
  usageOf,
  moveDay,
  placeRecipe,
  applySetupChange,
  moveSetupDay,
  prepDays,
  readPlan,
  readSettings,
  setDayServings,
  toggleMeal,
  toggleMealAllWeek,
} from './planner'
import { plannedBatches } from './grocery'
import type { PlanSettings, PlannableMeal } from '../types'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32
    return seed / 2 ** 32
  }
}

describe('generatePlan', () => {
  it('fills only enabled days and chosen meals', () => {
    const s = defaultSettings()
    s.days[2].meals = []
    s.days[0].meals = ['breakfast', 'dinner']
    const plan = generatePlan(RECIPES, s, seeded(1))
    expect(Object.keys(plan.days[0].meals).sort()).toEqual(['breakfast', 'dinner'])
    expect(plan.days[2].meals).toEqual({})
    expect(plan.days[1].meals.dinner?.recipeId).toBeTruthy()
  })

  it('respects every profile picked for the day and the meal type', () => {
    const s: PlanSettings = defaultSettings()
    s.days = s.days.map(() => ({ meals: ['dinner', 'breakfast'], profiles: ['vegetarian', 'gluten-free'] }))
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
    expect(plan.days[0].meals.dinner).toEqual({ recipeId: null, servings: 4 })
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
      expect(next.days[3].meals.dinner).toEqual({ recipeId: keep, locked: true, servings: 4 })
      // the kept recipe isn't repeated on another night
      expect(next.days.filter((d) => d.meals.dinner?.recipeId === keep)).toHaveLength(1)
    }
  })

  it('drops a locked meal whose day is no longer planned', () => {
    const s = defaultSettings()
    const plan = toggleSlotLock(generatePlan(RECIPES, s, seeded(4)), 0, 'dinner')
    s.days[0].meals = []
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

describe('servings per meal', () => {
  it('uses each meal\'s own servings and falls back to the default', () => {
    const s = defaultSettings()
    s.days[0].meals = ['breakfast', 'dinner']
    s.days[0].servings = { breakfast: 2 }
    const plan = generatePlan(RECIPES, s, seeded(1))
    expect(plan.days[0].meals.breakfast!.servings).toBe(2)
    expect(plan.days[0].meals.dinner!.servings).toBe(4)
  })

  it('scales batches to the servings of each meal', () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, meals: i < 2 ? ['dinner'] : [], servings: { dinner: i === 0 ? 2 : 8 } }))
    let plan = generatePlan(RECIPES, s, seeded(3))
    const id = 'lentil-soup' // serves 6
    plan = setSlot(setSlot(plan, 0, 'dinner', id), 1, 'dinner', id)
    const cooks = plannedRecipes(plan, getRecipe)
    expect(cooks.map((c) => [c.servings, c.batches])).toEqual([
      [2, 0.5],
      [8, 1.5],
    ])
    expect(plannedBatches(plan, getRecipe).get(id)!.batches).toBe(2)
  })
})

describe('likes and dislikes', () => {
  it('never picks a disliked recipe at random', () => {
    const some = candidatesFor(RECIPES, 'breakfast', []).map((r) => r.id)
    const disliked = some.slice(0, some.length - 2)
    const s = defaultSettings()
    s.days = s.days.map((d) => ({ ...d, meals: ['breakfast'] }))
    for (let seed = 1; seed < 10; seed++) {
      const plan = generatePlan(RECIPES, s, seeded(seed), null, { disliked })
      for (const d of plan.days) expect(disliked).not.toContain(d.meals.breakfast!.recipeId)
      const swapped = rerollSlot(RECIPES, plan, 0, 'breakfast', seeded(seed + 50), { disliked })
      expect(disliked).not.toContain(swapped.days[0].meals.breakfast!.recipeId)
    }
  })

  it('picks favorites more often', () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, meals: i === 0 ? ['dinner'] : [] }))
    const favorites = candidatesFor(RECIPES, 'dinner', []).slice(0, 3).map((r) => r.id)
    let fav = 0
    let plain = 0
    const a = seeded(1)
    const b = seeded(2)
    for (let i = 0; i < 400; i++) {
      const id = generatePlan(RECIPES, s, a, null, { favorites }).days[0].meals.dinner!.recipeId!
      if (favorites.includes(id)) fav++
      plain += favorites.includes(generatePlan(RECIPES, s, b).days[0].meals.dinner!.recipeId!) ? 1 : 0
    }
    expect(fav).toBeGreaterThan(plain * 2)
  })
})

describe('lunch prep', () => {
  const prepWeek = () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, meals: i < 3 ? ['prepA', 'dinner'] : i < 5 ? ['prepB', 'dinner'] : ['dinner'] }))
    return s
  }

  it('fills prepped lunches with one recipe per prep, for the prep\'s people', () => {
    const plan = generatePlan(RECIPES, prepWeek(), seeded(4))
    const a = plan.prep!.A!.recipeId
    const b = plan.prep!.B!.recipeId
    expect(a).toBeTruthy()
    expect(b).not.toBe(a)
    expect(plan.days.slice(0, 3).map((d) => d.meals.prepA)).toEqual(Array(3).fill({ recipeId: a, servings: 2 }))
    expect(prepServings(plan, 'A')).toBe(6)
    // cooked once, scaled to 6 servings
    const cook = plannedRecipes(plan, getRecipe).find((c) => c.prep === 'A')!
    expect(cook).toMatchObject({ times: 1, servings: 6, batches: batchesFor(getRecipe(a)!, 6) })
    expect(cook.servedAt.map((x) => x.day)).toEqual([0, 1, 2])
    expect(usageOf(plan).get(a!)).toBe(1)
  })

  it('prefers recipes that hold up for all the prep days', () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, meals: i < 5 ? ['prepA'] : [] }))
    for (let seed = 1; seed < 30; seed++) {
      const r = getRecipe(generatePlan(RECIPES, s, seeded(seed)).prep!.A!.recipeId)!
      expect(prepAdvice(r, [0, 1, 2, 3, 4]).status).not.toBe('bad')
    }
  })

  it('swaps a prep on every day it covers, and keeps it when locked', () => {
    const s = prepWeek()
    const plan = generatePlan(RECIPES, s, seeded(6))
    const swapped = rerollPrep(RECIPES, plan, 'A', seeded(2))
    const id = swapped.prep!.A!.recipeId
    expect(id).not.toBe(plan.prep!.A!.recipeId)
    expect(swapped.days.slice(0, 3).every((d) => d.meals.prepA!.recipeId === id)).toBe(true)
    const locked = togglePrepLock(swapped, 'A')
    for (let seed = 1; seed < 10; seed++) expect(generatePlan(RECIPES, s, seeded(seed), locked).prep!.A).toEqual({ recipeId: id, locked: true })
  })

  it('says which days to freeze when a recipe won\'t keep in the fridge', () => {
    const r = (fridgeDays: number, freezes: boolean) => ({ ...RECIPES[0], storage: { fridgeDays, freezes, tip: '' } })
    expect(prepAdvice(r(4, true), [0, 1, 2, 3])).toEqual({ status: 'ok', fridge: [0, 1, 2, 3], freeze: [] })
    expect(prepAdvice(r(4, true), [0, 1, 2, 3, 4])).toEqual({ status: 'freeze', fridge: [0, 1, 2, 3], freeze: [4] })
    expect(prepAdvice(r(3, false), [0, 2, 4]).status).toBe('bad')
    expect(prepAdvice(r(3, false), [2, 3, 4]).status).toBe('ok')
  })
})

describe('moveDay', () => {
  const week = () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, meals: i === 4 ? [] : i < 3 ? ['prepA', 'dinner'] : ['breakfast', 'dinner'] }))
    return generatePlan(RECIPES, s, seeded(12))
  }

  it('trades two days\' meals, keeping prepped lunches on their weekdays', () => {
    const plan = week()
    const moved = moveDay(plan, 0, 3) // Monday (prep lunch) <-> Thursday
    expect(moved.days[3].meals.dinner).toBe(plan.days[0].meals.dinner)
    expect(moved.days[0].meals.dinner).toBe(plan.days[3].meals.dinner)
    expect(moved.days[0].meals.breakfast).toBe(plan.days[3].meals.breakfast)
    expect(moved.days[0].meals.prepA).toBe(plan.days[0].meals.prepA) // prep stays Monday
    expect(moved.days[3].meals.prepA).toBeUndefined()
    expect(moved.days[1]).toBe(plan.days[1])
    expect(moveDay(moveDay(plan, 1, 5), 5, 1).days.map((d) => d.meals.dinner)).toEqual(plan.days.map((d) => d.meals.dinner))
  })

  it('moves a day onto a day that is not planned', () => {
    const plan = week()
    const moved = moveDay(plan, 6, 4) // Sunday -> Friday (unplanned)
    expect(moved.days[4]).toMatchObject({ enabled: true, meals: plan.days[6].meals })
    expect(moved.days[6].enabled).toBe(false)
    expect(moved.days[6].meals).toEqual({})
    // a prep day emptied by a move keeps its prepped lunch
    const fromPrep = moveDay(plan, 1, 4)
    expect(fromPrep.days[1]).toMatchObject({ enabled: true, meals: { prepA: plan.days[1].meals.prepA } })
    expect(fromPrep.days[4].meals).toEqual({ dinner: plan.days[1].meals.dinner })
  })
})

describe('placeRecipe', () => {
  const dinner = RECIPES.find((r) => r.mealTypes.includes('dinner'))!.id
  const other = RECIPES.filter((r) => r.mealTypes.includes('dinner'))[1].id

  it('starts a week when there is none, with only that meal planned and locked', () => {
    const s = defaultSettings()
    const { plan } = placeRecipe(null, s, 2, 'dinner', dinner)
    expect(plan.days[2]).toMatchObject({ enabled: true, meals: { dinner: { recipeId: dinner, locked: true, servings: 4 } } })
    expect(plan.days.filter((d) => d.enabled)).toHaveLength(1)
  })

  it('replaces the meal, keeps its servings, and survives a new week', () => {
    const s = defaultSettings()
    let plan = generatePlan(RECIPES, s, seeded(3))
    plan.days[1].meals.dinner!.servings = 6
    plan = placeRecipe(plan, s, 1, 'dinner', other).plan
    expect(plan.days[1].meals.dinner).toMatchObject({ recipeId: other, locked: true, servings: 6 })
    const next = generatePlan(RECIPES, s, seeded(9), plan)
    expect(next.days[1].meals.dinner?.recipeId).toBe(other)
  })

  it('adds the day and meal to the setup when they were not planned', () => {
    const s = defaultSettings()
    s.days[5].meals = []
    const lunch = RECIPES.find((r) => r.mealTypes.includes('lunch'))!.id
    let r = placeRecipe(null, s, 5, 'prepA', lunch)
    expect(r.settings.days[5]).toMatchObject({ meals: ['prepA'] })
    r = placeRecipe(r.plan, r.settings, 0, 'breakfast', lunch)
    expect(r.settings.days[0].meals).toEqual(['breakfast', 'dinner'])
    const next = generatePlan(RECIPES, r.settings, seeded(4), r.plan)
    expect(next.days[5].meals.prepA?.recipeId).toBe(lunch)
    expect(next.days[0].meals.breakfast?.recipeId).toBe(lunch)
    expect(next.days[0].meals.dinner?.recipeId).toBeTruthy()
  })

  it('a prepped lunch takes the recipe for the whole prep, locked', () => {
    const s = defaultSettings()
    for (const i of [0, 1, 2]) s.days[i] = { ...s.days[i], meals: ['prepA', 'dinner'] }
    const plan = generatePlan(RECIPES, s, seeded(5))
    const lunch = RECIPES.find((r) => r.mealTypes.includes('lunch'))!.id
    const r = placeRecipe(plan, s, 1, 'prepA', lunch)
    expect(r.plan.prep?.A).toEqual({ recipeId: lunch, locked: true })
    expect([0, 1, 2].map((i) => r.plan.days[i].meals.prepA?.recipeId)).toEqual([lunch, lunch, lunch])
    expect(r.settings).toBe(s)
  })
})

describe('checkbox setup', () => {
  const setup = (days: PlannableMeal[][]): PlanSettings => ({ ...defaultSettings(), days: days.map((meals) => ({ meals, profiles: [] })) })
  const week = () => setup([['prepA'], ['prepA', 'dinner'], ['prepA', 'prepB', 'dinner'], ['prepB', 'dinner'], ['prepB'], ['breakfast', 'dinner'], []])
  const ids = (p: ReturnType<typeof generatePlan>) => p.days.map((d) => Object.fromEntries(Object.entries(d.meals).map(([m, slot]) => [m, slot!.recipeId])))

  it('plans exactly the checked boxes, both preps on one day included', () => {
    const plan = generatePlan(RECIPES, week(), seeded(2))
    expect(plan.days.map((d) => Object.keys(d.meals))).toEqual(week().days.map((d) => d.meals))
    expect(plan.days[2].meals.prepA!.recipeId).not.toBe(plan.days[2].meals.prepB!.recipeId)
    expect(plan.days[6].enabled).toBe(false)
  })

  it('adds up a prep whose servings differ on one day', () => {
    const s = setDayServings(week(), 1, 'prepA', 5)
    const plan = generatePlan(RECIPES, s, seeded(2))
    expect(prepServings(plan, 'A')).toBe(9)
    expect(prepServings(plan, 'B')).toBe(6)
    expect(setDayServings(s, 1, 'prepA', 2).days[1].servings).toEqual({})
  })

  it('checks or clears a meal for the whole week', () => {
    const all = toggleMealAllWeek(week(), 'dinner')
    expect(all.days.every((d) => d.meals.includes('dinner'))).toBe(true)
    expect(toggleMealAllWeek(all, 'dinner').days.some((d) => d.meals.includes('dinner'))).toBe(false)
  })

  it('changing a box later changes only that meal, and undoing it brings the recipe back', () => {
    const s = week()
    const plan = generatePlan(RECIPES, s, seeded(3))
    const off = toggleMeal(s, 1, 'dinner')
    const without = applySetupChange(RECIPES, plan, s, off, seeded(5), {}, plan)
    const expected = ids(plan)
    delete expected[1].dinner
    expect(ids(without)).toEqual(expected)
    expect(without.createdAt).toBe(plan.createdAt)
    expect(ids(applySetupChange(RECIPES, without, off, toggleMeal(off, 1, 'dinner'), seeded(6), {}, plan))).toEqual(ids(plan))
    const more = applySetupChange(RECIPES, plan, s, toggleMeal(s, 0, 'dinner'), seeded(7), {}, plan)
    expect(more.days[0].meals.dinner!.recipeId).toBeTruthy()
    expect(ids(more).slice(1)).toEqual(ids(plan).slice(1))
  })

  it('a day added to a prep gets the prep\'s recipe; clearing its last day drops the prep', () => {
    const s = week()
    const plan = generatePlan(RECIPES, s, seeded(3))
    const added = applySetupChange(RECIPES, plan, s, toggleMeal(s, 6, 'prepA'), seeded(1))
    expect(added.days[6]).toMatchObject({ enabled: true, meals: { prepA: { recipeId: plan.prep!.A!.recipeId, servings: 2 } } })
    expect(prepServings(added, 'A')).toBe(8)
    const cleared = toggleMealAllWeek(toggleMealAllWeek(s, 'prepB'), 'prepB')
    const none = applySetupChange(RECIPES, plan, s, cleared, seeded(1), {}, plan)
    expect(none.prep!.B).toBeUndefined()
    expect(prepDays(none.days, 'B')).toEqual([])
    expect(none.days[4].enabled).toBe(false)
    const back = applySetupChange(RECIPES, none, cleared, s, seeded(9), {}, plan)
    expect(ids(back)).toEqual(ids(plan))
  })

  it('new servings reach the week without changing recipes', () => {
    const s = week()
    const plan = generatePlan(RECIPES, s, seeded(3))
    const next = applySetupChange(RECIPES, plan, s, setDayServings({ ...s, servings: { ...s.servings, dinner: 6 } }, 2, 'prepB', 1), seeded(1))
    expect(next.days[1].meals.dinner!.servings).toBe(6)
    expect(prepServings(next, 'B')).toBe(5)
    expect(ids(next)).toEqual(ids(plan))
  })

  it('a new food profile swaps only that day\'s unlocked meals that no longer fit', () => {
    const s = week()
    const plan = setSlot(generatePlan(RECIPES, s, seeded(3)), 1, 'dinner', RECIPES.find((r) => r.mealTypes.includes('dinner') && !r.profiles.includes('vegetarian'))!.id)
    const veg = { ...s, days: s.days.map((d, i) => (i === 1 ? { ...d, profiles: ['vegetarian'] } : d)) }
    const next = applySetupChange(RECIPES, plan, s, veg, seeded(4), {}, plan)
    expect(getRecipe(next.days[1].meals.dinner!.recipeId)!.profiles).toContain('vegetarian')
    expect(getRecipe(next.prep!.A!.recipeId)!.profiles).toContain('vegetarian')
    expect(next.days[3]).toEqual(plan.days[3])
    expect(ids(applySetupChange(RECIPES, next, veg, s, seeded(8), {}, plan))).toEqual(ids(plan))
    const locked = toggleSlotLock(plan, 1, 'dinner')
    expect(applySetupChange(RECIPES, locked, s, veg, seeded(4)).days[1].meals.dinner).toEqual(locked.days[1].meals.dinner)
  })

  it('dragging a day moves its checkboxes too, so the setup matches the week', () => {
    const s = setDayServings(week(), 1, 'dinner', 7)
    const plan = generatePlan(RECIPES, s, seeded(3))
    for (const [from, to] of [[1, 6], [5, 2], [0, 3]]) {
      const moved = moveSetupDay(s, from, to)
      expect(moved.days.map((d) => d.meals)).toEqual(moveDay(plan, from, to).days.map((d) => Object.keys(d.meals).sort((a, b) => order(a) - order(b))))
    }
    expect(moveSetupDay(s, 1, 6).days[6].servings).toEqual({ dinner: 7 })
  })
  const order = (m: string) => ['breakfast', 'prepA', 'prepB', 'dinner'].indexOf(m)
})

describe('reading what older versions saved', () => {
  it('turns days, preps and servings into checkboxes', () => {
    const old = {
      people: 5,
      prepPeople: 3,
      days: [
        { enabled: true, meals: ['lunch', 'dinner'], profiles: ['vegan'], prep: 'A', servings: { dinner: 2, snack: 9 } },
        { enabled: false, meals: ['dinner'], profiles: [], prep: 'B' },
        { enabled: true, meals: ['breakfast', 'lunch', 'snack'], profiles: [], prep: null },
      ],
    } as unknown as PlanSettings
    const s = readSettings(old)
    expect(s).toEqual({
      servings: { breakfast: 5, prepA: 3, prepB: 3, dinner: 5 },
      days: [
        { meals: ['prepA', 'dinner'], profiles: ['vegan'], servings: { dinner: 2 } },
        { meals: [], profiles: [], servings: {} },
        { meals: ['breakfast'], profiles: [], servings: {} },
      ],
    })
    expect(readSettings(s)).toBe(s)
  })

  it('keeps every meal of a saved week, with prepped lunches in their own slots', () => {
    const old = {
      createdAt: 'x',
      people: 4,
      prep: { B: { recipeId: 'lentil-soup' } },
      days: [
        { enabled: true, profiles: [], meals: { lunch: { recipeId: 'lentil-soup', prep: 'B', servings: 2 }, dinner: { recipeId: 'ground-beef-noodle-bowls', servings: 4 } } },
        { enabled: true, profiles: [], meals: { lunch: { recipeId: 'green-bean-bacon-salad', servings: 4 } } },
      ],
    } as unknown as Parameters<typeof readPlan>[0]
    const plan = readPlan(old)!
    expect(plan.days[0].meals).toEqual({ prepB: { recipeId: 'lentil-soup', servings: 2 }, dinner: { recipeId: 'ground-beef-noodle-bowls', servings: 4 } })
    expect(plan.days[1]).toBe(old!.days[1])
    expect(plannedRecipes(plan, getRecipe).map((c) => [c.recipe.id, c.prep])).toEqual([['lentil-soup', 'B'], ['ground-beef-noodle-bowls', undefined], ['green-bean-bacon-salad', undefined]])
    expect(readPlan(plan)).toBe(plan)
  })
})
