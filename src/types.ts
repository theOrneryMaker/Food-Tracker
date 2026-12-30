export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'side' | 'condiment'
export type ProfileId = string

export interface Macros {
  kcal: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}

export interface RecipeIngredient {
  ingredientId: string
  name: string
  quantity: number
  unit: string
  displayQuantity: string
  note: string
  grams: number
  optional: boolean
  kcal: number
  aisle: string | null
  /** Family recipes: the ingredient line as it was written. */
  line?: string
}

export interface Recipe {
  id: string
  name: string
  description: string
  origin: string
  source: string
  mealTypes: MealType[]
  profiles: ProfileId[]
  allergens: string[]
  containsOats: boolean
  cuisine: string
  prepMinutes: number
  cookMinutes: number
  servings: number
  servingNote: string
  totalWeightG: number
  servingWeightG: number
  weightIsEstimate: boolean
  nutrition: { total: Macros; perServing: Macros; per100g: Macros }
  ingredients: RecipeIngredient[]
  steps: string[]
  notes?: string
  /** Family recipes (added in the app): the web page it came from, and who added it. */
  sourceUrl?: string
  addedBy?: string
  /** Family recipes: how many ingredient lines aren't counted in the calories. */
  uncounted?: number
  /** How long it keeps once made (for meal prep). */
  storage: { fridgeDays: number; freezes: boolean; tip: string }
}

export interface Profile {
  id: ProfileId
  label: string
  rule: string
}

/** Meal types recipes can be browsed by. */
export const RECIPE_MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

/** A bulk lunch cooked once and packed for several days. */
export const PREP_KEYS = ['A', 'B'] as const
export type PrepKey = (typeof PREP_KEYS)[number]
export const prepName = (k: PrepKey) => `Prep ${k === 'A' ? 1 : 2}`

/** The four checkboxes a day has in the setup. */
export const PLANNABLE_MEALS = ['breakfast', 'prepA', 'prepB', 'dinner'] as const
export type PlannableMeal = (typeof PLANNABLE_MEALS)[number]

/**
 * Every slot a planned day can hold, in the order they're shown. Weeks made
 * before the checkbox setup can still have a fresh lunch or a snack; they stay
 * until a new week is made.
 */
export const WEEK_MEALS = ['breakfast', 'lunch', 'prepA', 'prepB', 'dinner', 'snack'] as const
export type WeekMeal = (typeof WEEK_MEALS)[number]

export const prepSlot = (k: PrepKey) => `prep${k}` as const
/** The prep a slot belongs to, if it's a prepped lunch. */
export const prepOf = (m: WeekMeal): PrepKey | undefined => (m === 'prepA' ? 'A' : m === 'prepB' ? 'B' : undefined)
/** The kind of recipe a slot takes. */
export const mealTypeOf = (m: WeekMeal) => (m === 'prepA' || m === 'prepB' ? 'lunch' : m)
export const mealName = (m: WeekMeal) => {
  const prep = prepOf(m)
  return prep ? `Lunch ${prepName(prep).toLowerCase()}` : m[0].toUpperCase() + m.slice(1)
}

export interface DaySettings {
  /** The checked boxes. None: the day isn't planned. */
  meals: PlannableMeal[]
  profiles: ProfileId[]
  /** Servings that differ from PlanSettings.servings on this day only. */
  servings?: Partial<Record<PlannableMeal, number>>
}

export interface PlanSettings {
  /** Servings for each meal; drives grocery amounts. */
  servings: Record<PlannableMeal, number>
  days: DaySettings[] // always 7, Monday first
}

export interface PlannedMeal {
  recipeId: string | null // null: nothing in the pool matched
  /** Kept when the week is regenerated. A prepped lunch is locked on its PrepBatch instead. */
  locked?: boolean
  /** Servings for this meal (older plans: WeekPlan.people). */
  servings?: number
}

export interface PrepBatch {
  recipeId: string | null
  locked?: boolean
}

export interface DayPlan {
  enabled: boolean
  profiles: ProfileId[]
  meals: Partial<Record<WeekMeal, PlannedMeal>>
}

export interface WeekPlan {
  createdAt: string
  people: number
  days: DayPlan[] // 7, Monday first
  /** Whole week locked: no swapping or regenerating until unlocked. */
  locked?: boolean
  /** Bulk lunch preps used this week; every slot of a prep has its batch's recipe. */
  prep?: Partial<Record<PrepKey, PrepBatch>>
}

export type Theme = 'light' | 'dark' | 'auto'
