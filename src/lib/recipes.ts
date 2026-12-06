import data from '../data/recipes.json'
import type { Profile, Recipe } from '../types'

export const RECIPES = data.recipes as unknown as Recipe[]
export const PROFILES = data.profiles as Profile[]
export const NUTRITION_SOURCE = data.nutritionSource as { name: string; method: string }

const byId = new Map(RECIPES.map((r) => [r.id, r]))
export function getRecipe(id: string | null | undefined): Recipe | undefined {
  return id ? byId.get(id) : undefined
}

export function profileLabel(id: string): string {
  return PROFILES.find((p) => p.id === id)?.label ?? id
}
