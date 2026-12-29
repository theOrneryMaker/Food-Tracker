import { describe, expect, it } from 'vitest'
import type { Recipe } from '../types'
import { amountText } from './share'
import { formatAmounts, formatWeight } from './units'

const one = (quantity: number, unit: string, displayQuantity = String(quantity)) =>
  ({ quantity, unit, displayQuantity }) as Recipe['ingredients'][number]

describe('formatWeight', () => {
  it('shows pounds and ounces, or grams and kilograms', () => {
    expect(formatWeight(800, 'imperial')).toBe('1 lb 12 oz')
    expect(formatWeight(453.6, 'imperial')).toBe('1 lb')
    expect(formatWeight(28, 'imperial')).toBe('1 oz')
    expect(formatWeight(15, 'imperial')).toBe('0.5 oz')
    expect(formatWeight(5, 'imperial')).toBe('0.18 oz')
    expect(formatWeight(453.6, 'metric')).toBe('454 g')
    expect(formatWeight(1360.8, 'metric')).toBe('1.36 kg')
  })
})

describe('amountText', () => {
  it('leaves amounts already in the chosen system as written', () => {
    expect(amountText(one(1.5, 'lb', '1½'), 1, 'imperial')).toBe('1½ lb')
    expect(amountText(one(24, 'oz'), 1, 'imperial')).toBe('24 oz')
    expect(amountText(one(800, 'g'), 1, 'metric')).toBe('800 g')
  })
  it('converts weights and ml', () => {
    expect(amountText(one(1.5, 'lb', '1½'), 1, 'metric')).toBe('680 g')
    expect(amountText(one(1.5, 'lb', '1½'), 2, 'metric')).toBe('1.36 kg')
    expect(amountText(one(800, 'g'), 0.5, 'imperial')).toBe('14.1 oz')
    expect(amountText(one(240, 'ml'), 1, 'imperial')).toBe('8.1 fl oz')
  })
  it('never converts cups, spoons, cans or counts', () => {
    for (const s of ['imperial', 'metric'] as const) {
      expect(amountText(one(0.5, 'cup', '½'), 1, s)).toBe('½ cup')
      expect(amountText(one(2, 'can'), 2, s)).toBe('4 cans')
      expect(amountText(one(3, 'each'), 1, s)).toBe('3')
    }
  })
})

describe('formatAmounts', () => {
  it('adds up weights written in different units', () => {
    const chicken = [{ unit: 'lb', quantity: 1 }, { unit: 'cup', quantity: 2 }, { unit: 'g', quantity: 800 }]
    expect(formatAmounts(chicken, 'imperial')).toBe('2 lb 12 oz + 2 cups')
    expect(formatAmounts(chicken, 'metric')).toBe('1.25 kg + 2 cups')
  })
})
