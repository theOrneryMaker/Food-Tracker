import { describe, expect, it } from 'vitest'
import { addRecipeFile, familyRecipes, getRecipe, RECIPES } from './recipes'

describe('addRecipeFile', () => {
  const sample = (id: string, name = 'Test dish') => ({ ...RECIPES[0], id, name, origin: 'family' })

  it('adds the recipes in a file to the family recipes', () => {
    const res = addRecipeFile(JSON.stringify([sample('file-a'), sample('file-b')]))
    expect(res).toEqual({ added: 2, replaced: 0 })
    expect(getRecipe('file-a')?.name).toBe('Test dish')
    expect(familyRecipes().map((r) => r.id)).toEqual(expect.arrayContaining(['file-a', 'file-b']))
  })

  it('replaces a family recipe with the same id instead of doubling it', () => {
    const res = addRecipeFile(JSON.stringify([sample('file-a', 'New name')]))
    expect(res).toEqual({ added: 0, replaced: 1 })
    expect(familyRecipes().filter((r) => r.id === 'file-a')).toHaveLength(1)
    expect(getRecipe('file-a')?.name).toBe('New name')
  })

  it('turns down files that are not recipe lists', () => {
    expect(addRecipeFile('not json')).toHaveProperty('error')
    expect(addRecipeFile('{"a":1}')).toHaveProperty('error')
    expect(addRecipeFile('[{"id":"x"}]')).toHaveProperty('error')
  })
})
