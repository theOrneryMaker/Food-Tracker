import { useEffect, useState } from 'react'

/**
 * Everything the app saves goes through here, into this device's browser storage.
 * Meal planner keys start with "food-tracker:v1:" and Eat Out keys with "roulette:v1:"
 * (the names the two apps used when they were separate, so saved data carries over).
 * Backup and Restore (lib/backup.ts) copies every key with these prefixes.
 */
export const STORAGE_PREFIXES = ['food-tracker:v1:', 'roulette:v1:'] as const
export type StoragePrefix = (typeof STORAGE_PREFIXES)[number]

export function readSaved<T>(fullKey: string): T | undefined {
  try {
    const raw = localStorage.getItem(fullKey)
    if (raw != null) return JSON.parse(raw) as T
  } catch {
    /* corrupted or unavailable storage: fall back to the default */
  }
  return undefined
}

export function writeSaved(fullKey: string, value: unknown) {
  try {
    localStorage.setItem(fullKey, JSON.stringify(value))
  } catch {
    /* storage full or blocked (private mode); keep working in memory */
  }
}

export function makePersistentState(prefix: StoragePrefix) {
  return function usePersistentState<T>(key: string, initial: () => T) {
    const [value, setValue] = useState<T>(() => {
      const saved = readSaved<T>(prefix + key)
      return saved === undefined ? initial() : saved
    })
    useEffect(() => writeSaved(prefix + key, value), [key, value])
    return [value, setValue] as const
  }
}

/** Meal planner settings and data. */
export const usePersistentState = makePersistentState('food-tracker:v1:')
