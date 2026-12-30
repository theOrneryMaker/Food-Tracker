import type { WeekPlan } from '../types'
import type { ExtraItem } from './grocery'
import { readSaved, saveValue } from './storage'

const CHECKS = 'food-tracker:v1:grocery-checks'
const EXTRAS = 'food-tracker:v1:grocery-extras'

/**
 * A new week starts with nothing checked off, so extras already bought for the old week would
 * come back as things to buy. Takes those off the list; returns how to put them back.
 */
export function dropBoughtExtras(oldPlan: WeekPlan): () => void {
  const extras = readSaved<ExtraItem[]>(EXTRAS) ?? []
  const checks = readSaved<{ planCreatedAt: string | null; have: Record<string, boolean> }>(CHECKS)
  const have = checks?.planCreatedAt === oldPlan.createdAt ? checks.have : {}
  const left = extras.filter((e) => !have[e.id])
  if (left.length === extras.length) return () => {}
  saveValue(EXTRAS, left)
  return () => saveValue(EXTRAS, extras)
}
