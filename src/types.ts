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

export interface DaySettings {
  enabled: boolean
  meals: PlannableMeal[]
  profiles: ProfileId[]
}

export interface PlanSettings {
  /** How many people eat each planned meal; drives grocery amounts. */
  people: number
  days: DaySettings[] // always 7, Monday first
}

export interface PlannedMeal {
  recipeId: string | null // null: nothing in the pool matched
  /** Kept when the week is regenerated. */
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
}

export type Theme = 'light' | 'dark' | 'auto'
