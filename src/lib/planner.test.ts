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
  applyToEveryDay,
  dinnerDays,
  everyDayTemplate,
  prepDays,
  toggleDinnerDay,
  togglePrepDay,
} from './planner'
import { plannedBatches } from './grocery'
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
    s.days = s.days.map((d, i) => ({ ...d, enabled: i < 2, servings: { dinner: i === 0 ? 2 : 8 } }))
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
    const lunches = candidatesFor(RECIPES, 'lunch', []).map((r) => r.id)
    const disliked = lunches.slice(0, lunches.length - 2)
    const s = defaultSettings()
    s.days = s.days.map((d) => ({ ...d, meals: ['lunch'] }))
    for (let seed = 1; seed < 10; seed++) {
      const plan = generatePlan(RECIPES, s, seeded(seed), null, { disliked })
      for (const d of plan.days) expect(disliked).not.toContain(d.meals.lunch!.recipeId)
      const swapped = rerollSlot(RECIPES, plan, 0, 'lunch', seeded(seed + 50), { disliked })
      expect(disliked).not.toContain(swapped.days[0].meals.lunch!.recipeId)
    }
  })

  it('picks favorites more often', () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, enabled: i === 0 }))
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
    s.prepPeople = 2
    s.days = s.days.map((d, i) => ({ ...d, meals: ['lunch', 'dinner'], prep: i < 3 ? 'A' : i < 5 ? 'B' : null }))
    return s
  }

  it('fills prepped lunches with one recipe per prep, for the prep\'s people', () => {
    const plan = generatePlan(RECIPES, prepWeek(), seeded(4))
    const a = plan.prep!.A!.recipeId
    const b = plan.prep!.B!.recipeId
    expect(a).toBeTruthy()
    expect(b).not.toBe(a)
    expect(plan.days.slice(0, 3).map((d) => d.meals.lunch)).toEqual(Array(3).fill({ recipeId: a, prep: 'A', servings: 2 }))
    expect(plan.days[5].meals.lunch).toMatchObject({ servings: 4 })
    expect(plan.days[5].meals.lunch!.prep).toBeUndefined()
    expect(prepServings(plan, 'A')).toBe(6)
    // cooked once, scaled to 6 servings
    const cook = plannedRecipes(plan, getRecipe).find((c) => c.prep === 'A')!
    expect(cook).toMatchObject({ times: 1, servings: 6, batches: batchesFor(getRecipe(a)!, 6) })
    expect(cook.servedAt.map((x) => x.day)).toEqual([0, 1, 2])
    expect(usageOf(plan).get(a!)).toBe(1)
  })

  it('prefers recipes that hold up for all the prep days', () => {
    const s = defaultSettings()
    s.days = s.days.map((d, i) => ({ ...d, meals: ['lunch'], prep: i < 5 ? 'A' : null }))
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
    expect(swapped.days.slice(0, 3).every((d) => d.meals.lunch!.recipeId === id)).toBe(true)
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
    s.days = s.days.map((d, i) => ({ ...d, meals: ['lunch', 'dinner'], prep: i < 3 ? 'A' : null, enabled: i !== 4 }))
    return generatePlan(RECIPES, s, seeded(12))
  }

  it('trades two days\' meals, keeping prepped lunches on their weekdays', () => {
    const plan = week()
    const moved = moveDay(plan, 0, 3) // Monday (prep lunch) <-> Thursday
    expect(moved.days[3].meals.dinner).toBe(plan.days[0].meals.dinner)
    expect(moved.days[0].meals.dinner).toBe(plan.days[3].meals.dinner)
    expect(moved.days[0].meals.lunch).toBe(plan.days[0].meals.lunch) // prep stays Monday
    expect(moved.days[3].meals.lunch).toBeUndefined() // Thursday's own lunch went to Monday's prep day: dropped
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
    expect(fromPrep.days[1]).toMatchObject({ enabled: true, meals: { lunch: plan.days[1].meals.lunch } })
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
    s.days[5].enabled = false
    const lunch = RECIPES.find((r) => r.mealTypes.includes('lunch'))!.id
    let r = placeRecipe(null, s, 5, 'lunch', lunch)
    expect(r.settings.days[5]).toMatchObject({ enabled: true, meals: ['lunch'] })
    r = placeRecipe(r.plan, r.settings, 0, 'breakfast', lunch)
    expect(r.settings.days[0].meals).toEqual(['breakfast', 'dinner'])
    const next = generatePlan(RECIPES, r.settings, seeded(4), r.plan)
    expect(next.days[5].meals.lunch?.recipeId).toBe(lunch)
    expect(next.days[0].meals.breakfast?.recipeId).toBe(lunch)
    expect(next.days[0].meals.dinner?.recipeId).toBeTruthy()
  })

  it('a prepped lunch takes the recipe for the whole prep, locked', () => {
    const s = defaultSettings()
    for (const i of [0, 1, 2]) s.days[i] = { ...s.days[i], meals: ['lunch', 'dinner'], prep: 'A' }
    const plan = generatePlan(RECIPES, s, seeded(5))
    const lunch = RECIPES.find((r) => r.mealTypes.includes('lunch'))!.id
    const r = placeRecipe(plan, s, 1, 'lunch', lunch)
    expect(r.plan.prep?.A).toEqual({ recipeId: lunch, locked: true })
    expect([0, 1, 2].map((i) => r.plan.days[i].meals.lunch?.recipeId)).toEqual([lunch, lunch, lunch])
    expect(r.settings).toBe(s)
  })
})

describe('prepped lunch and dinner are separate choices', () => {
  const off = () => {
    const s = defaultSettings()
    s.days[0].enabled = false
    return s
  }

  it('a prep on a day that was off plans only lunch', () => {
    const s = togglePrepDay(off(), 0, 'A')
    expect(Object.keys(generatePlan(RECIPES, s, seeded(1)).days[0].meals)).toEqual(['lunch'])
    expect(togglePrepDay(s, 0, 'A').days[0].enabled).toBe(false)
  })

  it('a prep on a day with dinner keeps dinner, and dinner can come off by itself', () => {
    const both = togglePrepDay(defaultSettings(), 0, 'A')
    expect(both.days[0].meals.sort()).toEqual(['dinner', 'lunch'])
    const lunchOnly = toggleDinnerDay(both, 0)
    expect(prepDays(lunchOnly.days, 'A')).toEqual([0])
    expect(dinnerDays(lunchOnly.days)).toEqual([1, 2, 3, 4, 5, 6])
    expect(dinnerDays(toggleDinnerDay(lunchOnly, 0).days)).toContain(0)
    expect(dinnerDays(togglePrepDay(both, 0, 'A').days)).toContain(0)
  })

  it('an Every day change to the food profile leaves each day its own meals', () => {
    const s = toggleDinnerDay(togglePrepDay(defaultSettings(), 0, 'A'), 0)
    const t = everyDayTemplate(s)
    expect(t.meals).toEqual(['dinner'])
    const next = applyToEveryDay(s, t, { ...t, profiles: ['vegetarian'] })
    expect(next.days.map((d) => d.meals)).toEqual(s.days.map((d) => d.meals))
    expect(next.days.every((d) => d.profiles[0] === 'vegetarian')).toBe(true)
  })

  it('an Every day meal change reaches every planned day but keeps prepped lunches', () => {
    const s = togglePrepDay(defaultSettings(), 0, 'A')
    const t = everyDayTemplate(s)
    const none = applyToEveryDay(s, t, { ...t, meals: [] })
    expect(none.days.map((d) => d.meals)).toEqual([['lunch'], [], [], [], [], [], []])
    const t2 = everyDayTemplate(none)
    expect(dinnerDays(applyToEveryDay(none, t2, { ...t2, meals: ['dinner'] }).days)).toHaveLength(7)
  })
})
