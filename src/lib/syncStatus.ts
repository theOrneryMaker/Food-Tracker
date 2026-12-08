import { useSyncExternalStore } from 'react'

/**
 * Family sharing's state, kept apart from lib/sync.ts so the screen can show it without
 * loading the database code (which loads in the background after the app opens).
 */
export type SyncState =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signed-in'; email: string; online: boolean; lastSync: string | null }
  | { kind: 'unavailable'; reason: string }

let state: SyncState = { kind: 'loading' }
const listeners = new Set<() => void>()

export function setSyncState(next: SyncState) {
  state = next
  listeners.forEach((l) => l())
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    () => state,
  )
}

/** Loads lib/sync.ts on first use. */
export const loadSync = () => import('./sync')
