import { useSyncExternalStore } from 'react'
import bundled from '../data/recipes.json'
import type { Profile, Recipe } from '../types'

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
const URL = import.meta.env.VITE_RECIPES_URL || `${import.meta.env.BASE_URL}recipes.json`

export let RECIPES: Recipe[] = []
export let PROFILES: Profile[] = []
export let NUTRITION_SOURCE = { name: '', method: '' }
let current: RecipeData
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
  RECIPES = d.recipes
  PROFILES = d.profiles
  NUTRITION_SOURCE = d.nutritionSource
  byId = new Map(RECIPES.map((r) => [r.id, r]))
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
    revision++
    listeners.forEach((l) => l())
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
