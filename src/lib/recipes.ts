import { useSyncExternalStore } from 'react'
import bundled from '../data/recipes.json'
import type { Profile, Recipe } from '../types'
import { readSaved, saveValue, watchKey } from './storage'

// The recipe list ships inside the app, and the website also serves it as
// recipes.json. Each time the app opens it checks that file, and when the
// website has newer recipes it switches to them and keeps a copy for offline
// use. So new recipes need a website update, never a reinstall.

type RecipeData = {
  schemaVersion: number
  generated: string
  updated?: string
  version?: string
  nutritionSource: { name: string; method: string }
  profiles: Profile[]
  recipes: Recipe[]
}

const CACHE_KEY = 'food-tracker:v1:recipes-cache'
/** Recipes the family added in the app (imported from websites or typed in). Shared between phones. */
export const FAMILY_KEY = 'food-tracker:v1:family-recipes'
const URL = import.meta.env.VITE_RECIPES_URL || `${import.meta.env.BASE_URL}recipes.json`

export let RECIPES: Recipe[] = []
export let PROFILES: Profile[] = []
export let NUTRITION_SOURCE = { name: '', method: '' }
let current: RecipeData
let family: Recipe[] = []
let byId = new Map<string, Recipe>()
let revision = 0
const listeners = new Set<() => void>()

function usable(d: unknown): d is RecipeData {
  const x = d as RecipeData | null
  return (
    !!x && x.schemaVersion === 1 && Array.isArray(x.recipes) && x.recipes.length > 0 &&
    x.recipes.every((r) => typeof r?.id === 'string' && Array.isArray(r.ingredients)) && Array.isArray(x.profiles)
  )
}

/** True when `d` is a different recipe list that is at least as new as the one in use. */
function newer(d: RecipeData): boolean {
  return d.version !== current.version && (d.updated ?? d.generated) >= (current.updated ?? current.generated)
}

function apply(d: RecipeData) {
  current = d
  PROFILES = d.profiles
  NUTRITION_SOURCE = d.nutritionSource
  merge()
}

/** The pool plus the family's own recipes. */
function merge() {
  // A family recipe with a starter recipe's id is the family's edited copy of it, and takes its place.
  const mine = new Map(family.map((r) => [r.id, r]))
  RECIPES = [...current.recipes.map((r) => mine.get(r.id) ?? r), ...family.filter((r) => !current.recipes.some((p) => p.id === r.id))]
  byId = new Map(RECIPES.map((r) => [r.id, r]))
}

function changed() {
  revision++
  listeners.forEach((l) => l())
}

function loadFamily(raw: string | null) {
  let list: unknown
  try {
    list = raw == null ? [] : JSON.parse(raw)
  } catch {
    return
  }
  family = Array.isArray(list) ? list.filter((r): r is Recipe => typeof r?.id === 'string' && Array.isArray(r.ingredients) && !!r.nutrition) : []
}

apply(bundled as unknown as RecipeData)
try {
  const raw = localStorage.getItem(CACHE_KEY)
  const saved: unknown = raw && JSON.parse(raw)
  if (usable(saved) && newer(saved)) apply(saved)
  else if (raw) localStorage.removeItem(CACHE_KEY) // older than this app's own list
} catch {
  /* no storage: use the built-in list */
}
loadFamily(JSON.stringify(readSaved<Recipe[]>(FAMILY_KEY) ?? []))
merge()
watchKey(FAMILY_KEY, (raw) => {
  loadFamily(raw)
  merge()
  changed()
})

export function familyRecipes(): Recipe[] {
  return family
}

/** Add a family recipe, or replace it when one with the same id exists. */
export function saveFamilyRecipe(r: Recipe) {
  const i = family.findIndex((x) => x.id === r.id)
  saveValue(FAMILY_KEY, i >= 0 ? family.map((x) => (x.id === r.id ? r : x)) : [...family, r])
}

/**
 * Add a whole recipe file (a JSON list of recipes, like the cookbook file) to the family recipes.
 * A recipe with the same id as one already there replaces it. Returns how many were added, or an error.
 */
export function addRecipeFile(text: string): { added: number; replaced: number } | { error: string } {
  let list: unknown
  try {
    list = JSON.parse(text)
  } catch {
    return { error: "That file isn't a recipe file." }
  }
  if (!Array.isArray(list)) return { error: "That file isn't a recipe file." }
  const good = list.filter((r): r is Recipe => typeof r?.id === 'string' && typeof r?.name === 'string' && Array.isArray(r.ingredients) && !!r.nutrition)
  if (good.length === 0) return { error: 'No recipes found in that file.' }
  const incoming = new Map(good.map((r) => [r.id, r]))
  const replaced = family.filter((r) => incoming.has(r.id)).length
  saveValue(FAMILY_KEY, [...family.filter((r) => !incoming.has(r.id)), ...incoming.values()])
  return { added: incoming.size - replaced, replaced }
}

/** True when the family added this recipe or changed it. */
export function isFamilyRecipe(id: string): boolean {
  return family.some((r) => r.id === id)
}

/** The starter list's own version of a recipe (before any family edits), if it has one. */
export function starterRecipe(id: string): Recipe | undefined {
  return current.recipes.find((r) => r.id === id)
}

/** Delete a family recipe. For an edited starter recipe, this puts the original back. */
export function deleteFamilyRecipe(id: string) {
  saveValue(FAMILY_KEY, family.filter((x) => x.id !== id))
}

/** Fetch the website's recipes.json and switch to it if it is newer. Fails quietly offline. */
export async function refreshRecipes(): Promise<boolean> {
  try {
    const res = await fetch(URL, { cache: 'no-cache' })
    if (!res.ok) return false
    const d: unknown = await res.json()
    if (!usable(d) || !newer(d)) return false
    apply(d)
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(d))
    } catch {
      /* storage full: the new list still works until the app closes */
    }
    changed()
    return true
  } catch {
    return false
  }
}

/** Changes each time a newer recipe list is loaded. */
export function useRecipesRevision(): number {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => revision,
  )
}

/** When the recipe list in use was last updated, e.g. "2026-12-06". */
export function recipesUpdated(): string {
  return (current.updated ?? current.generated).slice(0, 10)
}

export function getRecipe(id: string | null | undefined): Recipe | undefined {
  return id ? byId.get(id) : undefined
}

export function profileLabel(id: string): string {
  return PROFILES.find((p) => p.id === id)?.label ?? id
}
