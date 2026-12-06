import { useEffect, useState } from 'react'

const PREFIX = 'food-tracker:v1:'

export function usePersistentState<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      if (raw != null) return JSON.parse(raw) as T
    } catch {
      /* corrupted or unavailable storage: fall back to the default */
    }
    return initial()
  })
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      /* storage full or blocked (private mode); keep working in memory */
    }
  }, [key, value])
  return [value, setValue] as const
}
