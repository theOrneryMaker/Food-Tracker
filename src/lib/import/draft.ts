import type { MealType, Recipe, RecipeIngredient } from '../../types'
import { formatQuantity, round } from '../format'
import { parseLine } from './lines'
import { foodById, gramsFor, matchFood, nutrientsFor, type Food } from './foods'
import type { PageRecipe } from './page'

/** One ingredient line in the review form. */
export interface DraftLine {
  text: string
  quantity: number
  unit: string
  name: string
  note: string
  optional: boolean
  /** The food it counts as, or null when it isn't counted. */
  foodId: string | null
  grams: number
  /** The weight is a rough guess, or couldn't be worked out: worth a look. */
  check: boolean
}

/** A recipe being imported or edited, before it's saved. */
export interface Draft {
  id?: string
  name: string
  description: string
  servings: number
  prepMinutes: number
  cookMinutes: number
  mealTypes: MealType[]
  kidFriendly: boolean
  cuisine: string
  fridgeDays: number
  freezes: boolean
  lines: DraftLine[]
  steps: string[]
  notes: string
  sourceUrl: string
  site: string
}

export function lineFor(foods: Food[], text: string, foodId?: string | null): DraftLine {
  const p = parseLine(text)
  const food = foodId === undefined ? matchFood(foods, p.name, p.quantity, p.unit) : foodId ? foodById(foods, foodId) ?? null : null
  return weigh({ ...p, foodId: food?.id ?? null, grams: 0, check: false }, food)
}

/** Work out the grams for a line from its amount and food. */
export function weigh(line: DraftLine, food: Food | null | undefined): DraftLine {
  if (!food) return { ...line, foodId: null, grams: 0, check: line.quantity > 0 && !line.optional }
  const g = gramsFor(food, line.quantity, line.unit)
  return { ...line, foodId: food.id, grams: g ? round(g.grams, 1) : 0, check: !g || g.guess }
}

const MEAL_WORDS: [RegExp, MealType][] = [
  [/breakfast|brunch/i, 'breakfast'],
  [/lunch|sandwich|salad|soup/i, 'lunch'],
  [/dinner|main|entr[eé]e|supper/i, 'dinner'],
  [/snack|appetizer|dessert/i, 'snack'],
  [/side/i, 'side'],
  [/sauce|dressing|condiment|seasoning|spice mix|marinade/i, 'condiment'],
]

export function draftFromPage(page: PageRecipe, foods: Food[]): Draft {
  const mealTypes = [...new Set(MEAL_WORDS.filter(([re]) => page.category.some((c) => re.test(c))).map(([, m]) => m))]
  const total = page.totalMinutes ?? 0
  const prep = page.prepMinutes ?? (page.cookMinutes != null ? Math.max(0, total - page.cookMinutes) : total)
  const cook = page.cookMinutes ?? Math.max(0, total - prep)
  return {
    name: page.name,
    description: page.description.length > 300 ? page.description.slice(0, 297).replace(/\s+\S*$/, '') + '…' : page.description,
    servings: page.servings && page.servings > 0 ? page.servings : 4,
    prepMinutes: prep,
    cookMinutes: cook,
    mealTypes: mealTypes.length ? mealTypes : ['dinner'],
    kidFriendly: false,
    cuisine: page.cuisine,
    fridgeDays: 3,
    freezes: false,
    lines: page.ingredients.map((t) => lineFor(foods, t)),
    steps: page.steps,
    notes: page.servings ? '' : page.yieldText ? `Makes ${page.yieldText}.` : '',
    sourceUrl: page.url,
    site: page.site,
  }
}

export function emptyDraft(): Draft {
  return {
    name: '', description: '', servings: 4, prepMinutes: 15, cookMinutes: 30, mealTypes: ['dinner'], kidFriendly: false,
    cuisine: '', fridgeDays: 3, freezes: false, lines: [], steps: [], notes: '', sourceUrl: '', site: '',
  }
}

/** Open a saved family recipe in the form again. */
export function draftFromRecipe(r: Recipe, foods: Food[]): Draft {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    servings: r.servings,
    prepMinutes: r.prepMinutes,
    cookMinutes: r.cookMinutes,
    mealTypes: r.mealTypes,
    kidFriendly: r.profiles.includes('kid-friendly'),
    cuisine: r.cuisine,
    fridgeDays: r.storage.fridgeDays,
    freezes: r.storage.freezes,
    lines: r.ingredients.map((i) => {
      const food = i.ingredientId.startsWith('line:') ? null : foodById(foods, i.ingredientId)
      const amount = i.displayQuantity ? `${i.displayQuantity}${i.unit === 'each' || !i.unit ? '' : ` ${i.unit}`} ` : ''
      const line = lineFor(foods, i.line ?? `${amount}${i.name}${i.note ? `, ${i.note}` : ''}`, food?.id ?? null)
      return {
        ...line,
        quantity: i.quantity,
        unit: i.unit === 'each' ? '' : i.unit,
        name: i.line ? line.name : i.name,
        note: i.line ? line.note : i.note,
        optional: i.optional,
        grams: i.grams,
        check: food ? line.check && i.grams === 0 : line.check,
      }
    }),
    steps: r.steps,
    notes: r.notes ?? '',
    sourceUrl: r.sourceUrl ?? '',
    site: r.source,
  }
}

const ALLERGEN_FLAGS = ['dairy', 'egg', 'gluten', 'soy', 'peanut', 'tree_nut', 'fish', 'shellfish', 'sesame']
const ANIMAL = ['meat', 'poultry', 'fish', 'shellfish', 'pork']

export function slug(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'recipe'
}

/** Totals for the form: kcal and macros for the whole recipe. */
export function draftTotals(d: Draft, foods: Food[]) {
  const t = [0, 0, 0, 0, 0]
  const flags = new Set<string>()
  let uncounted = 0
  for (const l of d.lines) {
    const food = l.foodId ? foodById(foods, l.foodId) : undefined
    if (!food) {
      if (l.quantity > 0 && !l.optional) uncounted++
      continue
    }
    food.flags.forEach((f) => flags.add(f))
    nutrientsFor(food, l.grams).forEach((v, i) => (t[i] += v))
  }
  const weight = d.lines.reduce((s, l) => s + (l.foodId ? l.grams : 0), 0)
  return { kcal: t[0], protein: t[1], carbs: t[2], fat: t[3], fiber: t[4], flags, uncounted, weight }
}

/** `base`: the recipe being edited, whose source and packing tip carry over. */
export function recipeFromDraft(d: Draft, foods: Food[], by: string, base?: Recipe): Recipe {
  const tot = draftTotals(d, foods)
  const s = Math.max(1, d.servings)
  const total = { kcal: tot.kcal, protein: tot.protein, carbs: tot.carbs, fat: tot.fat, fiber: tot.fiber }
  const per = Object.fromEntries(Object.entries(total).map(([k, v]) => [k, v / s])) as typeof total
  const weight = Math.max(1, tot.weight)
  const r = (m: typeof total, n = 0) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, round(v, n)])) as typeof total

  // Diet profiles follow the same rules as the starter recipes. When a line isn't counted we
  // can't tell what's in it, so the "free of" profiles are left off rather than guessed.
  const f = tot.flags
  const sure = tot.uncounted === 0
  const profiles: string[] = []
  const veg = sure && !ANIMAL.some((a) => f.has(a))
  if (veg) profiles.push('vegetarian')
  if (veg && !f.has('dairy') && !f.has('egg') && !f.has('honey')) profiles.push('vegan')
  if (per.protein >= 20 && per.protein * 4 >= 0.25 * per.kcal) profiles.push('high-protein')
  if (sure && per.carbs - per.fiber <= 15 && !(d.mealTypes.length === 1 && d.mealTypes[0] === 'condiment')) profiles.push('low-carb')
  if (sure && !f.has('gluten')) profiles.push('gluten-free')
  if (sure && !f.has('dairy')) profiles.push('dairy-free')
  if (d.prepMinutes + d.cookMinutes <= 30) profiles.push('quick')
  if (d.kidFriendly) profiles.push('kid-friendly')

  const ingredients: RecipeIngredient[] = d.lines.map((l) => {
    const food = l.foodId ? foodById(foods, l.foodId) : undefined
    const unit = l.unit === '' && l.quantity > 0 ? 'each' : l.unit
    return {
      ingredientId: food ? food.id : `line:${l.name.toLowerCase()}`,
      name: food?.catalog ? food.name : l.name,
      quantity: l.quantity,
      unit,
      displayQuantity: formatQuantity(l.quantity),
      note: l.note,
      grams: food ? round(l.grams, 1) : 0,
      optional: l.optional,
      kcal: food ? round(nutrientsFor(food, l.grams)[0]) : 0,
      aisle: food ? food.aisle : 'Other',
      line: l.text,
    }
  })

  return {
    id: d.id ?? `family-${slug(d.name)}-${Date.now().toString(36)}`,
    name: d.name.trim() || 'Untitled recipe',
    description: d.description.trim(),
    origin: 'family',
    source: base?.source ?? (d.site || `Added by ${by}`),
    sourceUrl: d.sourceUrl || undefined,
    addedBy: base?.addedBy ?? by,
    mealTypes: d.mealTypes.length ? d.mealTypes : ['dinner'],
    profiles,
    allergens: ALLERGEN_FLAGS.filter((a) => f.has(a)),
    containsOats: f.has('oats'),
    cuisine: d.cuisine.trim() || 'Family',
    prepMinutes: Math.max(0, Math.round(d.prepMinutes)),
    cookMinutes: Math.max(0, Math.round(d.cookMinutes)),
    servings: s,
    servingNote: base?.servingNote ?? '',
    totalWeightG: round(weight),
    servingWeightG: round(weight / s),
    weightIsEstimate: true,
    nutrition: { total: r(total), perServing: r(per, 1), per100g: r(Object.fromEntries(Object.entries(total).map(([k, v]) => [k, (v * 100) / weight])) as typeof total, 1) },
    ingredients,
    steps: d.steps.map((x) => x.trim()).filter(Boolean),
    notes: d.notes.trim() || undefined,
    storage: { fridgeDays: Math.max(0, Math.round(d.fridgeDays)), freezes: d.freezes, tip: base?.storage.tip ?? '' },
    uncounted: tot.uncounted || undefined,
  }
}
