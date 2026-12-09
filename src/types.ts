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

/** The meals a person can plan for a day. */
export const PLANNABLE_MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const
export type PlannableMeal = (typeof PLANNABLE_MEALS)[number]

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

/** A bulk lunch cooked once and packed for several days. */
export const PREP_KEYS = ['A', 'B'] as const
export type PrepKey = (typeof PREP_KEYS)[number]
export const prepName = (k: PrepKey) => `Prep ${k === 'A' ? 1 : 2}`

export interface DaySettings {
  enabled: boolean
  meals: PlannableMeal[]
  profiles: ProfileId[]
  /** Servings per meal; a missing meal uses PlanSettings.people. */
  servings?: Partial<Record<PlannableMeal, number>>
  /** Lunch this day comes from a bulk prep. */
  prep?: PrepKey | null
}

export interface PlanSettings {
  /** Default servings for each meal; drives grocery amounts. */
  people: number
  days: DaySettings[] // always 7, Monday first
  /** How many people eat the prepped lunches. */
  prepPeople?: number
}

export interface PlannedMeal {
  recipeId: string | null // null: nothing in the pool matched
  /** Kept when the week is regenerated. */
  locked?: boolean
  /** Servings for this meal (older plans: WeekPlan.people). */
  servings?: number
  /** Comes from this bulk prep; the recipe is chosen on the prep, not here. */
  prep?: PrepKey
}

export interface PrepBatch {
  recipeId: string | null
  locked?: boolean
}

export interface DayPlan {
  enabled: boolean
  profiles: ProfileId[]
  meals: Partial<Record<PlannableMeal, PlannedMeal>>
}

export interface WeekPlan {
  createdAt: string
  people: number
  days: DayPlan[] // 7, Monday first
  /** Whole week locked: no swapping or regenerating until unlocked. */
  locked?: boolean
  /** Bulk lunch preps used this week. */
  prep?: Partial<Record<PrepKey, PrepBatch>>
}

export type Theme = 'light' | 'dark' | 'auto'
