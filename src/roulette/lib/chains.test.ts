import { describe, expect, it } from 'vitest'
import { filterChains, isKnownChain, normalizeName } from './chains'

describe('chains', () => {
  it('normalizes names', () => {
    expect(normalizeName("The Applebee's Grill & Bar")).toBe('applebees grill and bar')
    expect(normalizeName('Café Olé')).toBe('cafe ole')
  })
  it('spots known chains with extra words', () => {
    expect(isKnownChain("Applebee's Grill + Bar")).toBe(true)
    expect(isKnownChain('Olive Garden Italian Restaurant')).toBe(true)
    expect(isKnownChain("McDonald's")).toBe(true)
    expect(isKnownChain('Chick-fil-A')).toBe(true)
  })
  it('leaves local names alone', () => {
    expect(isKnownChain("Rosa's Kitchen")).toBe(false)
    expect(isKnownChain('Subwayside Diner')).toBe(false)
    expect(isKnownChain('Olive Tree Bistro')).toBe(false)
  })
  it('drops fast food types and names repeated 3+ times', () => {
    const mk = (id: string, name: string, types: string[] = ['restaurant']) => ({ id, name, types, primaryType: types[0] })
    const { keep, skipped } = filterChains([
      mk('1', 'Golden Wok'),
      mk('2', 'Burger Barn', ['fast_food_restaurant']),
      mk('3', 'Taco Town'), mk('4', 'Taco Town'), mk('5', 'Taco Town'),
      mk('6', 'Two Spot'), mk('7', 'Two Spot'),
    ])
    expect(keep.map((p) => p.id)).toEqual(['1', '6', '7'])
    expect(skipped).toHaveLength(4)
  })
})
