import { useEffect, useRef, useState } from 'react'

/**
 * Everything the app saves goes through here, into this device's browser storage.
 * Meal planner keys start with "food-tracker:v1:" and Eat Out keys with "roulette:v1:"
 * (the names the two apps used when they were separate, so saved data carries over).
 * Backup and Restore (lib/backup.ts) copies every key with these prefixes, and family
 * sharing (lib/sync.ts) copies the keys in SHARED_KEYS to and from the shared database.
 */
export const STORAGE_PREFIXES = ['food-tracker:v1:', 'roulette:v1:'] as const
export type StoragePrefix = (typeof STORAGE_PREFIXES)[number]

/** Saved data both phones share once signed in. Theme, open tab and the like stay per phone. */
export const SHARED_KEYS = [
  'food-tracker:v1:plan',
  'food-tracker:v1:plan-settings', // from versions with a week setup; read for the usual servings
  'food-tracker:v1:usual-servings',
  'food-tracker:v1:favorites',
  'food-tracker:v1:liked',
  'food-tracker:v1:disliked',
  'food-tracker:v1:grocery-checks',
  'food-tracker:v1:grocery-extras',
  'food-tracker:v1:family-recipes',
  'food-tracker:v1:printed-cards',
  'food-tracker:v1:photos', // which recipes have a family photo; the pictures travel on their own (lib/photos.ts)
  'roulette:v1:settings',
  'roulette:v1:places',
  'roulette:v1:tried',
  'roulette:v1:hidden',
  'roulette:v1:google-key',
  'roulette:v1:google-usage',
] as const

type Listener = (raw: string | null) => void
const listeners = new Map<string, Set<Listener>>()
let onUserChange: ((fullKey: string, raw: string) => void) | null = null

export function readRaw(fullKey: string): string | null {
  try {
    return localStorage.getItem(fullKey)
  } catch {
    return null
  }
}

export function readSaved<T>(fullKey: string): T | undefined {
  const raw = readRaw(fullKey)
  if (raw == null) return undefined
  try {
    return JSON.parse(raw) as T
  } catch {
    return undefined // corrupted: fall back to the default
  }
}

function writeRaw(fullKey: string, raw: string) {
  try {
    localStorage.setItem(fullKey, raw)
  } catch {
    /* storage full or blocked (private mode); keep working in memory */
  }
}

/** Called by family sharing for every change the person makes on this phone. */
export function onLocalChange(fn: ((fullKey: string, raw: string) => void) | null) {
  onUserChange = fn
}

/** A change that came from the other phone: save it and show it, without sending it back. */
export function applyRemote(fullKey: string, raw: string) {
  if (readRaw(fullKey) === raw) return
  writeRaw(fullKey, raw)
  listeners.get(fullKey)?.forEach((l) => l(raw))
}

/** Be told whenever a key changes, here or on the other phone. Returns a function that stops it. */
export function watchKey(fullKey: string, fn: (raw: string | null) => void): () => void {
  let set = listeners.get(fullKey)
  if (!set) listeners.set(fullKey, (set = new Set()))
  set.add(fn)
  return () => void set.delete(fn)
}

/** Save a value outside a component (shared with the other phone like any other change). */
export function saveValue(fullKey: string, value: unknown) {
  const raw = JSON.stringify(value)
  if (raw === readRaw(fullKey)) return
  writeRaw(fullKey, raw)
  listeners.get(fullKey)?.forEach((l) => l(raw))
  onUserChange?.(fullKey, raw)
}

export function makePersistentState(prefix: StoragePrefix) {
  return function usePersistentState<T>(key: string, initial: () => T) {
    const fullKey = prefix + key
    const [value, setValue] = useState<T>(() => {
      const saved = readSaved<T>(fullKey)
      return saved === undefined ? initial() : saved
    })
    // The last value saved or loaded. Only a value that differs from it is a new change,
    // so untouched defaults aren't saved and the other phone's changes aren't sent back.
    const last = useRef<string>(JSON.stringify(value))

    useEffect(() => {
      const listener: Listener = (raw) => {
        if (raw == null || raw === last.current) return
        try {
          const next = JSON.parse(raw) as T
          last.current = raw
          setValue(next)
        } catch {
          /* ignore a bad value */
        }
      }
      let set = listeners.get(fullKey)
      if (!set) listeners.set(fullKey, (set = new Set()))
      set.add(listener)
      return () => void set.delete(listener)
    }, [fullKey])

    useEffect(() => {
      const raw = JSON.stringify(value)
      if (raw === last.current) return
      last.current = raw
      if (raw === readRaw(fullKey)) return
      writeRaw(fullKey, raw)
      onUserChange?.(fullKey, raw)
    }, [fullKey, value])

    return [value, setValue] as const
  }
}

/** Meal planner settings and data. */
export const usePersistentState = makePersistentState('food-tracker:v1:')
