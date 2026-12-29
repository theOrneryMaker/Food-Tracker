import { useSyncExternalStore } from 'react'
import { formatAmount, round } from './format'
import { readSaved, saveValue, watchKey } from './storage'

/**
 * Which weights to show: oz and lb, or g and kg. Only what's shown changes; recipes keep the
 * amounts they were saved with. ml and fl oz follow too. Cups, spoons and counts never convert.
 */
export type UnitSystem = 'imperial' | 'metric'

// Not in SHARED_KEYS: each phone keeps its own choice.
const KEY = 'food-tracker:v1:units'
const current = (): UnitSystem => (readSaved<UnitSystem>(KEY) === 'metric' ? 'metric' : 'imperial')

export function useUnits(): [UnitSystem, (u: UnitSystem) => void] {
  return [useSyncExternalStore((fn) => watchKey(KEY, fn), current), (u) => saveValue(KEY, u)]
}

export const G_PER_OZ = 28.3495
const ML_PER_FLOZ = 29.5735

type Kind = 'weight' | 'volume'
/** Size of each unit that converts, in grams or ml. */
const UNITS: Record<string, { kind: Kind; system: UnitSystem; size: number }> = {
  g: { kind: 'weight', system: 'metric', size: 1 },
  kg: { kind: 'weight', system: 'metric', size: 1000 },
  oz: { kind: 'weight', system: 'imperial', size: G_PER_OZ },
  lb: { kind: 'weight', system: 'imperial', size: 16 * G_PER_OZ },
  ml: { kind: 'volume', system: 'metric', size: 1 },
  l: { kind: 'volume', system: 'metric', size: 1000 },
  floz: { kind: 'volume', system: 'imperial', size: ML_PER_FLOZ },
}

/** True when an amount in this unit is shown in the chosen system without converting it. */
export const shownAsWritten = (unit: string, system: UnitSystem) => !UNITS[unit] || UNITS[unit].system === system

const small = (n: number) => round(n, n < 0.5 ? 2 : 1)

/** 453.6 -> "1 lb" or "454 g"; 800 -> "1 lb 12 oz" or "800 g"; 1360 -> "3 lb" or "1.36 kg". */
export function formatWeight(grams: number, system: UnitSystem): string {
  if (system === 'metric') return grams >= 999.5 ? `${round(grams / 1000, 2)} kg` : `${grams < 10 ? round(grams, 1) : round(grams)} g`
  const oz = grams / G_PER_OZ
  if (oz < 15.95) return `${small(oz)} oz`
  const whole = Math.round(oz)
  const lb = Math.floor(whole / 16)
  return whole % 16 ? `${lb} lb ${whole % 16} oz` : `${lb} lb`
}

function formatVolume(ml: number, system: UnitSystem): string {
  if (system === 'metric') return ml >= 999.5 ? `${round(ml / 1000, 2)} l` : `${ml < 10 ? round(ml, 1) : round(ml)} ml`
  return `${small(ml / ML_PER_FLOZ)} fl oz`
}

/**
 * Amounts of one ingredient as text, weights in the chosen system. Weights written in
 * different units are added together, so 1 lb and 800 g reads as one weight.
 */
export function formatAmounts(amounts: { unit: string; quantity: number }[], system: UnitSystem): string {
  const parts: string[] = []
  const done = new Set<Kind>()
  for (const a of amounts) {
    const kind = UNITS[a.unit]?.kind
    if (!kind) {
      parts.push(formatAmount(a.quantity, a.unit))
      continue
    }
    if (done.has(kind)) continue
    done.add(kind)
    const same = amounts.filter((b) => UNITS[b.unit]?.kind === kind)
    if (same.length === 1 && system === 'imperial' && shownAsWritten(a.unit, system)) {
      parts.push(formatAmount(a.quantity, a.unit === 'floz' ? 'fl oz' : a.unit)) // keeps 1½ lb and 24 oz as they are
      continue
    }
    const total = same.reduce((sum, b) => sum + b.quantity * UNITS[b.unit].size, 0)
    if (total > 0) parts.push((kind === 'weight' ? formatWeight : formatVolume)(total, system))
  }
  return parts.filter(Boolean).join(' + ')
}
