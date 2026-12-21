import { describe, expect, it } from 'vitest'
import data from '../data/recipes.json'
import type { Recipe } from '../types'
import { recipeText } from './share'

const recipes = data.recipes as unknown as Recipe[]
const r = recipes.find((x) => x.steps.length > 1 && x.ingredients.length > 2)!

describe('recipeText', () => {
  it('writes out the name, ingredients and numbered steps', () => {
    const t = recipeText(r)
    expect(t.startsWith(`${r.name}\n`)).toBe(true)
    expect(t).toContain(`Serves ${r.servings}`)
    expect(t).toContain('INGREDIENTS')
    expect(t).toContain(`1. ${r.steps[0]}`)
    expect(t).toContain(`- `)
    expect(t).not.toContain('scaled')
  })

  it('scales amounts and says so', () => {
    const t = recipeText(r, r.servings * 2)
    expect(t).toContain(`Serves ${r.servings * 2}`)
    expect(t).toContain(`scaled from ${r.servings} servings`)
  })
})
