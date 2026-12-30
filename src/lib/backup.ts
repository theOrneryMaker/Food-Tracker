import { STORAGE_PREFIXES } from './storage'

/**
 * Backup and Restore: copies everything this device has saved (meal plans, favorites, liked and
 * hidden recipes, settings, Eat Out lists and Google key) into one block of text, and
 * puts it back. Used to move from the website to the Android app, or to another phone.
 * The recipe list itself is left out: every copy of the app gets it from the website. So are the
 * family's recipe photos, which are too big for a block of text; family sharing carries those.
 */

const SKIP = new Set(['food-tracker:v1:recipes-cache', 'food-tracker:v1:photos', 'food-tracker:v1:photos-unsent'])
const MARK = 'meal-planner-backup'

interface Backup {
  kind: typeof MARK
  version: 1
  saved: string
  data: Record<string, string>
}

const ours = (k: string) => STORAGE_PREFIXES.some((p) => k.startsWith(p)) && !SKIP.has(k)

export function makeBackup(): string {
  const data: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && ours(k)) data[k] = localStorage.getItem(k) ?? ''
  }
  const b: Backup = { kind: MARK, version: 1, saved: new Date().toISOString(), data }
  return JSON.stringify(b)
}

/** What a backup holds, in words, or an error message if the text isn't a backup. */
export function describeBackup(text: string): { ok: true; backup: Backup; summary: string } | { ok: false; error: string } {
  let b: Backup
  try {
    b = JSON.parse(text.trim()) as Backup
  } catch {
    return { ok: false, error: "That isn't a backup. Paste the whole backup text, from { to }." }
  }
  if (!b || b.kind !== MARK || b.version !== 1 || typeof b.data !== 'object') {
    return { ok: false, error: "That isn't a Meal Planner backup." }
  }
  const keys = Object.keys(b.data).filter(ours)
  const has = (k: string) => keys.includes(k)
  const count = (k: string) => {
    try {
      const v: unknown = JSON.parse(b.data[k])
      return Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0
    } catch {
      return 0
    }
  }
  const n = (k: string, one: string, many: string) => {
    const c = count(k)
    return c > 0 && `${c} ${c === 1 ? one : many}`
  }
  const parts = [
    has('food-tracker:v1:plan') && b.data['food-tracker:v1:plan'] !== 'null' && 'the week plan',
    n('food-tracker:v1:favorites', 'favorite', 'favorites'),
    n('food-tracker:v1:liked', 'liked recipe', 'liked recipes'),
    n('roulette:v1:tried', 'tried restaurant', 'tried restaurants'),
    has('roulette:v1:google-key') && b.data['roulette:v1:google-key'] !== '""' && 'the Google key',
  ].filter(Boolean)
  const when = new Date(b.saved).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  return { ok: true, backup: b, summary: `Saved ${when}${parts.length ? `, with ${parts.join(', ')}` : ''}.` }
}

/** Replace everything saved on this device with the backup. The caller reloads the app after. */
export function restoreBackup(b: Backup) {
  const old: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && ours(k)) old.push(k)
  }
  old.forEach((k) => localStorage.removeItem(k))
  for (const [k, v] of Object.entries(b.data)) if (ours(k)) localStorage.setItem(k, v)
}
