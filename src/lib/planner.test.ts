import { describe, expect, it } from 'vitest'
import { RECIPES, getRecipe } from './recipes'
import {
  batchesFor,
  candidatesFor,
  clearPrep,
  emptyPlan,
  plannedAmount,
  emptySpots,
  fillSpots,
  moveDay,
  newRecipes,
  pickPrep,
  pickRecipe,
  placeMeal,
  placeText,
  plannedRecipes,
  prepAdvice,
  prepDays,
  prepServings,
  readPlan,
  removeMeal,
  rerollSlot,
  setPrep,
  setServings,
  togglePrepDay,
  usageOf,
  usualFrom,
} from './planner'
import { plannedBatches } from './grocery'
import type { WeekPlan } from '../types'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32
    return seed / 2 ** 32
  }
}

const USUAL = { breakfast: 4, lunch: 2, dinner: 4 }
const ALL = [0, 1, 2, 3, 4, 5, 6]
const empty = () => emptyPlan(USUAL)
const lunches = candidatesFor(RECIPES, 'lunch', []).map((r) => r.id)
const dinners = (seed = 3, days = ALL) => fillSpots(RECIPES, empty(), emptySpots(empty(), ['dinner'], days), [], USUAL, seeded(seed))
/** Prep 1 on Monday to Wednesday, prep 2 on Wednesday to Friday, and dinners. */
const week = () => {
  let p = setPrep(setPrep(dinners(), 'A', lunches[0]), 'B', lunches[1])
  for (const d of [0, 1, 2]) p = togglePrepDay(p, 'A', d, 2)
  for (const d of [2, 3, 4]) p = togglePrepDay(p, 'B', d, 2)
  return p
}

describe('adding meals to days', () => {
  it('a day can have just a prepped lunch, just dinner, or anything else', () => {
    let p = placeMeal(empty(), 0, 'prepA', lunches[0], 2)
    p = placeMeal(p, 1, 'dinner', 'lentil-soup', 4)
    expect(p.days[0]).toMatchObject({ enabled: true, meals: { prepA: { recipeId: lunches[0], servings: 2 } } })
    expect(Object.keys(p.days[0].meals)).toEqual(['prepA'])
    expect(Object.keys(p.days[1].meals)).toEqual(['dinner'])
    expect(p.days.filter((d) => d.enabled)).toHaveLength(2)
    expect(p.prep).toEqual({ A: { recipeId: lunches[0] } })
  })

  it('replacing a meal keeps its servings', () => {
    const p = setServings(dinners(), 1, 'dinner', 6)
    const next = placeMeal(p, 1, 'dinner', 'lentil-soup', 4)
    expect(next.days[1].meals.dinner).toEqual({ recipeId: 'lentil-soup', servings: 6 })
    expect(next.days[2]).toBe(p.days[2])
  })

  it('removing the last meal empties the day', () => {
    const p = removeMeal(dinners(), 4, 'dinner')
    expect(p.days[4]).toMatchObject({ enabled: false, meals: {} })
    expect(p.days.filter((d) => d.enabled)).toHaveLength(6)
  })

  it('swaps for a different recipe of the kind it was picked for', () => {
    const p = placeMeal(dinners(), 0, 'dinner', 'lentil-soup', 4, ['vegetarian'])
    for (let seed = 1; seed < 15; seed++) {
      const next = rerollSlot(RECIPES, p, 0, 'dinner', seeded(seed))
      const slot = next.days[0].meals.dinner!
      expect(slot.recipeId).not.toBe('lentil-soup')
      expect(getRecipe(slot.recipeId)!.profiles).toContain('vegetarian')
      expect(slot.kinds).toEqual(['vegetarian'])
      expect(next.days[1]).toBe(p.days[1])
    }
  })
})

describe('typed meals', () => {
  const typed = () => placeText(placeText(dinners(), 4, 'dinner', 'Pizza night'), 5, 'lunch', 'Leftovers')

  it('take a spot without adding cooking or shopping, and survive saving', () => {
    const p = typed()
    expect(p.days[4].meals).toEqual({ dinner: { recipeId: null, text: 'Pizza night' } })
    expect(plannedRecipes(p, getRecipe)).toHaveLength(6)
    expect(emptySpots(p, ['dinner'], ALL)).toEqual([])
    expect(readPlan(p)).toBe(p)
    // converting a week from an older version keeps them too
    expect(readPlan({ ...p, locked: false } as WeekPlan)!.days.map((d) => d.meals)).toEqual(p.days.map((d) => d.meals))
    expect(moveDay(p, 5, 6).days[6].meals.lunch).toEqual({ recipeId: null, text: 'Leftovers' })
  })

  it('a recipe can take their place, with the usual servings', () => {
    expect(placeMeal(typed(), 4, 'dinner', 'lentil-soup', 3).days[4].meals.dinner).toEqual({ recipeId: 'lentil-soup', servings: 3 })
  })

  it('are left out of a new week', () => {
    const next = newRecipes(RECIPES, typed(), seeded(2))
    expect(next.days[4]).toMatchObject({ enabled: false, meals: {} })
    expect(Object.keys(next.days[5].meals)).toEqual(['dinner'])
  })
})

describe('Fill my week', () => {
  it('fills only the empty spots of the chosen meals and days, without repeats', () => {
    const start = placeMeal(empty(), 2, 'dinner', 'lentil-soup', 6)
    const spots = emptySpots(start, ['dinner'], [1, 2, 3, 4])
    expect(spots.map((s) => s.day)).toEqual([1, 3, 4])
    const p = fillSpots(RECIPES, start, spots, [], USUAL, seeded(2))
    expect(p.days[2]).toBe(start.days[2])
    expect(p.days.map((d) => Object.keys(d.meals))).toEqual([[], ['dinner'], ['dinner'], ['dinner'], ['dinner'], [], []])
    expect(new Set(p.days.flatMap((d) => d.meals.dinner?.recipeId ?? [])).size).toBe(4)
    expect(emptySpots(p, ['dinner'], [1, 2, 3, 4])).toEqual([])
  })

  it('keeps to the kinds of food asked for, and leaves a spot empty when nothing matches', () => {
    const veg = fillSpots(RECIPES, empty(), emptySpots(empty(), ['dinner'], ALL), ['vegetarian'], USUAL, seeded(4))
    expect(veg.days.every((d) => getRecipe(d.meals.dinner!.recipeId)!.profiles.includes('vegetarian'))).toBe(true)
    const none = ['vegan', 'high-protein', 'low-carb', 'quick', 'kid-friendly']
    expect(candidatesFor(RECIPES, 'dinner', none)).toHaveLength(0)
    expect(fillSpots(RECIPES, empty(), [{ day: 0, meal: 'dinner' }], none, USUAL).days[0].enabled).toBe(false)
  })
})

describe('starting a new week', () => {
  it('keeps the spots, servings and kinds, with recipes that were not in the last one', () => {
    let old = setServings(week(), 1, 'dinner', 7)
    old = setServings(old, 1, 'prepA', 3)
    old = placeMeal(old, 3, 'dinner', 'lentil-soup', 4, ['vegetarian'])
    const next = newRecipes(RECIPES, old, seeded(8))
    expect(next.days.map((d) => Object.keys(d.meals).sort())).toEqual(old.days.map((d) => Object.keys(d.meals).sort()))
    expect(next.days[1].meals).toMatchObject({ dinner: { servings: 7 }, prepA: { servings: 3 } })
    expect(getRecipe(next.days[3].meals.dinner!.recipeId)!.profiles).toContain('vegetarian')
    const before = usageOf(old)
    expect([...usageOf(next).keys()].filter((id) => before.has(id))).toEqual([])
    expect(next.days[2].meals.prepB!.recipeId).toBe(next.prep!.B!.recipeId)
    expect(next.prep!.A!.recipeId).not.toBe(next.prep!.B!.recipeId)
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

describe('cooking for the week', () => {
  it('lists each planned recipe once with where it is served', () => {
    const p = dinners()
    const list = plannedRecipes(placeMeal(p, 1, 'dinner', p.days[0].meals.dinner!.recipeId!, 4), getRecipe)
    expect(list).toHaveLength(6)
    expect(list[0].servedAt).toEqual([
      { day: 0, meal: 'dinner' },
      { day: 1, meal: 'dinner' },
    ])
  })

  it('scales batches to the servings of each meal', () => {
    const id = 'lentil-soup' // serves 6
    const p = placeMeal(placeMeal(empty(), 0, 'dinner', id, 2), 1, 'dinner', id, 8)
    expect(plannedRecipes(p, getRecipe).map((c) => [c.servings, c.batches])).toEqual([
      [2, 0.5],
      [8, 1.5],
    ])
    expect(plannedBatches(p, getRecipe).get(id)!.batches).toBe(2)
  })
})

describe('likes and dislikes', () => {
  it('never picks a disliked recipe at random', () => {
    const some = candidatesFor(RECIPES, 'breakfast', []).map((r) => r.id)
    const disliked = some.slice(0, some.length - 2)
    for (let seed = 1; seed < 10; seed++) {
      const plan = fillSpots(RECIPES, empty(), emptySpots(empty(), ['breakfast'], ALL), [], USUAL, seeded(seed), { disliked })
      for (const d of plan.days) expect(disliked).not.toContain(d.meals.breakfast!.recipeId)
      const swapped = rerollSlot(RECIPES, plan, 0, 'breakfast', seeded(seed + 50), { disliked })
      expect(disliked).not.toContain(swapped.days[0].meals.breakfast!.recipeId)
    }
  })

  it('picks favorites more often', () => {
    const favorites = candidatesFor(RECIPES, 'dinner', []).slice(0, 3).map((r) => r.id)
    let fav = 0
    let plain = 0
    const a = seeded(1)
    const b = seeded(2)
    for (let i = 0; i < 400; i++) {
      const id = pickRecipe(RECIPES, 'dinner', [], new Map(), a, null, { favorites })!
      if (favorites.includes(id)) fav++
      plain += favorites.includes(pickRecipe(RECIPES, 'dinner', [], new Map(), b)!) ? 1 : 0
    }
    expect(fav).toBeGreaterThan(plain * 2)
  })
})

describe('lunch prep', () => {
  it('is cooked once for all its days, with its own servings each day', () => {
    const p = setServings(week(), 1, 'prepA', 5)
    expect(prepDays(p.days, 'A')).toEqual([0, 1, 2])
    expect(prepServings(p, 'A')).toBe(9)
    const cook = plannedRecipes(p, getRecipe).find((c) => c.prep === 'A')!
    expect(cook).toMatchObject({ times: 1, servings: 9, batches: batchesFor(getRecipe(lunches[0])!, 9) })
    expect(usageOf(p).get(lunches[0])).toBe(1)
    // both preps on Wednesday
    expect(p.days[2].meals).toMatchObject({ prepA: { recipeId: lunches[0] }, prepB: { recipeId: lunches[1] } })
  })

  it('changing the recipe changes every day it covers', () => {
    const p = setPrep(week(), 'A', lunches[3])
    expect([0, 1, 2].map((d) => p.days[d].meals.prepA!.recipeId)).toEqual([lunches[3], lunches[3], lunches[3]])
    expect(placeMeal(p, 5, 'prepA', lunches[4], 2).days[0].meals.prepA!.recipeId).toBe(lunches[4])
  })

  it('keeps its recipe while its days are changed, and goes when its last day is removed', () => {
    let p = week()
    for (const d of [0, 1, 2]) p = togglePrepDay(p, 'A', d, 2)
    expect(prepDays(p.days, 'A')).toEqual([])
    expect(p.prep!.A).toEqual({ recipeId: lunches[0] })
    expect(togglePrepDay(p, 'A', 6, 2).days[6].meals.prepA).toEqual({ recipeId: lunches[0], servings: 2 })
    let q = week()
    for (const d of [0, 1, 2]) q = removeMeal(q, d, 'prepA')
    expect(q.prep).toEqual({ B: { recipeId: lunches[1] } })
    expect(clearPrep(week(), 'B').days.some((d) => d.meals.prepB)).toBe(false)
  })

  it('prefers recipes that hold up for all the prep days', () => {
    for (let seed = 1; seed < 30; seed++) {
      const r = getRecipe(pickPrep(RECIPES, [0, 1, 2, 3, 4], [], new Map(), seeded(seed)))!
      expect(prepAdvice(r, [0, 1, 2, 3, 4]).status).not.toBe('bad')
    }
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
  it('trades two days\' meals, keeping prepped lunches on their weekdays', () => {
    const p = week()
    const moved = moveDay(p, 0, 3) // Monday <-> Thursday
    expect(moved.days[3].meals).toEqual({ prepB: p.days[3].meals.prepB, dinner: p.days[0].meals.dinner })
    expect(moved.days[0].meals).toEqual({ prepA: p.days[0].meals.prepA, dinner: p.days[3].meals.dinner })
    expect(moved.days[1]).toBe(p.days[1])
    expect(moveDay(moved, 3, 0).days.map((d) => d.meals)).toEqual(p.days.map((d) => d.meals))
  })

  it('moves a day onto a day that is not planned', () => {
    const p = removeMeal(week(), 5, 'dinner')
    const moved = moveDay(p, 6, 5)
    expect(moved.days[5]).toMatchObject({ enabled: true, meals: p.days[6].meals })
    expect(moved.days[6]).toMatchObject({ enabled: false, meals: {} })
  })
})

describe('reading what older versions saved', () => {
  it('starts the usual servings from the old week setup', () => {
    expect(usualFrom(null)).toEqual({ breakfast: 4, lunch: 2, dinner: 4 })
    expect(usualFrom({ people: 5, prepPeople: 3 })).toEqual({ breakfast: 5, lunch: 3, dinner: 5 })
    expect(usualFrom({ servings: { breakfast: 1, prepA: 3, dinner: 6 } })).toEqual({ breakfast: 1, lunch: 3, dinner: 6 })
  })

  it('keeps every meal of a saved week, moves prepped lunches to their own slots and drops locks', () => {
    const old = {
      createdAt: 'x',
      people: 4,
      locked: true,
      prep: { B: { recipeId: 'lentil-soup', locked: true } },
      days: [
        { enabled: true, profiles: [], meals: { lunch: { recipeId: 'lentil-soup', prep: 'B', servings: 2 }, dinner: { recipeId: 'ground-beef-noodle-bowls', servings: 4, locked: true } } },
        { enabled: true, profiles: [], meals: { lunch: { recipeId: 'green-bean-bacon-salad', servings: 4 } } },
        { enabled: true, profiles: [], meals: { dinner: { recipeId: null } } },
      ],
    } as unknown as WeekPlan
    const p = readPlan(old)!
    expect(p.days.map((d) => d.meals)).toEqual([
      { prepB: { recipeId: 'lentil-soup', servings: 2 }, dinner: { recipeId: 'ground-beef-noodle-bowls', servings: 4 } },
      { lunch: { recipeId: 'green-bean-bacon-salad', servings: 4 } },
      {},
    ])
    expect(p.days[2].enabled).toBe(false)
    expect(p.prep).toEqual({ B: { recipeId: 'lentil-soup' } })
    expect(p).not.toHaveProperty('locked')
    expect(plannedRecipes(p, getRecipe).map((c) => [c.recipe.id, c.prep])).toEqual([['lentil-soup', 'B'], ['ground-beef-noodle-bowls', undefined], ['green-bean-bacon-salad', undefined]])
    expect(readPlan(p)).toBe(p)
  })
})

describe('plannedAmount', () => {
  it('opens a planned recipe at what the shopping list buys for', () => {
    const recipe = RECIPES.find((r) => r.servings === 4 && r.mealTypes.includes('dinner'))!
    const amount = (n: number) => plannedAmount(placeMeal(empty(), 0, 'dinner', recipe.id, n), 0, 'dinner', recipe)
    expect(amount(4)).toEqual({ planned: 4, makes: 4 })
    expect(amount(6)).toEqual({ planned: 6, makes: 6 })
    expect(amount(5)).toEqual({ planned: 5, makes: 6 }) // half batches
  })
})
