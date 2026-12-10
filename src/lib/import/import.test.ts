import { describe, expect, it } from 'vitest'
import { parseLine } from './lines'
import { gramsFor, loadFoods, matchFood } from './foods'
import { jsonLdBlocks, minutes, recipeFromBlocks } from './page'
import { draftFromPage, recipeFromDraft } from './draft'

describe('ingredient lines', () => {
  const cases: [string, number, string, string][] = [
    ['1 ½ cups all-purpose flour, sifted', 1.5, 'cup', 'all-purpose flour'],
    ['1 1/2 cups milk', 1.5, 'cup', 'milk'],
    ['2 tablespoons olive oil', 2, 'tbsp', 'olive oil'],
    ['1 tsp. kosher salt', 1, 'tsp', 'kosher salt'],
    ['3 cloves garlic, minced', 3, 'clove', 'garlic'],
    ['1 (14.5 ounce) can diced tomatoes', 14.5, 'oz', 'diced tomatoes'],
    ['2 (8 oz) packages cream cheese, softened', 16, 'oz', 'cream cheese'],
    ['1 large egg', 1, 'large', 'egg'],
    ['2-3 carrots, peeled', 2.5, '', 'carrots'],
    ['Salt and pepper to taste', 0, '', 'Salt and pepper'],
    ['1 lb boneless skinless chicken breasts', 1, 'lb', 'boneless skinless chicken breasts'],
    ['500g beef mince', 500, 'g', 'beef mince'],
    ['½ cup (1 stick) unsalted butter, melted', 0.5, 'cup', 'unsalted butter'],
    ['a pinch of red pepper flakes', 1, 'pinch', 'red pepper flakes'],
    ['1 T sugar', 1, 'tbsp', 'sugar'],
    ['1 tomato', 1, '', 'tomato'],
    ['15 oz. can fire roasted diced tomatoes (with juices, $1.23)', 15, 'oz', 'fire roasted diced tomatoes'],
  ]
  for (const [text, q, unit, name] of cases) {
    it(text, () => {
      const p = parseLine(text)
      expect([p.quantity, p.unit, p.name]).toEqual([q, unit, name])
      expect(p.note).not.toContain('$')
    })
  }
})

describe('matching foods', async () => {
  const foods = await loadFoods()
  const cases: [string, string][] = [
    ['all-purpose flour', 'ap_flour'],
    ['olive oil', 'olive_oil'],
    ['extra-virgin olive oil', 'olive_oil'],
    ['kosher salt', 'kosher_salt'],
    ['garlic', 'garlic'],
    ['boneless skinless chicken breasts', 'chicken_breast'],
    ['yellow onion', 'onion'],
    ['scallions', 'scallion'],
    ['unsalted butter', 'butter'],
    ['diced tomatoes', 'diced_tomatoes'],
    ['eggs', 'egg'],
    ['carrots', 'carrot'],
    ['shredded cheddar cheese', 'cheddar'],
  ]
  for (const [name, id] of cases) it(name, () => expect(matchFood(foods, name)?.id).toBe(id))
  it('falls back to USDA', () => {
    const f = matchFood(foods, 'heavy whipping cream')
    expect(f?.name.toLowerCase()).toContain('cream')
    const a = matchFood(foods, 'fresh asparagus')
    expect(a?.id).toBe('asparagus')
    const k = matchFood(foods, 'kalamata olives')
    expect(k).toBeTruthy()
    const l = matchFood(foods, 'ground lamb')
    expect(l?.name.toLowerCase()).toContain('lamb')
  })
  it('weighs cups and counts', () => {
    expect(gramsFor(matchFood(foods, 'all-purpose flour')!, 2, 'cup')!.grams).toBe(250)
    expect(gramsFor(matchFood(foods, 'eggs')!, 2, 'large')!.grams).toBeGreaterThan(80)
    expect(gramsFor(matchFood(foods, 'olive oil')!, 3, 'tsp')!.grams).toBeCloseTo(13.5)
  })
})

const PAGE = `<html><head><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage","name":"x"},
{"@type":["Recipe"],"name":"Lemon Garlic Chicken &amp; Rice","recipeYield":["4","4 servings"],"prepTime":"PT15M","cookTime":"PT30M",
"recipeCategory":"Dinner","recipeCuisine":["American"],"recipeIngredient":["1 1/2 lb boneless skinless chicken breasts","1 cup long-grain white rice","2 cups chicken broth","2 tablespoons olive oil","4 cloves garlic, minced","1 lemon, juiced","Salt and pepper to taste"],
"recipeInstructions":[{"@type":"HowToSection","name":"Chicken","itemListElement":[{"@type":"HowToStep","text":"Season the chicken."},{"@type":"HowToStep","text":"Brown it in oil."}]},{"@type":"HowToStep","text":"Cook the rice in broth."}]}]}</script></head></html>`

describe('recipe pages', async () => {
  const foods = await loadFoods()
  it('reads durations', () => {
    expect(minutes('PT1H30M')).toBe(90)
    expect(minutes('P0DT0H20M')).toBe(20)
  })
  it('reads a recipe block and builds a recipe', () => {
    const page = recipeFromBlocks(jsonLdBlocks(PAGE), 'https://www.example.com/lemon-chicken')!
    expect(page.name).toBe('Lemon Garlic Chicken & Rice')
    expect(page.servings).toBe(4)
    expect(page.steps).toEqual(['Chicken:', 'Season the chicken.', 'Brown it in oil.', 'Cook the rice in broth.'])
    const d = draftFromPage(page, foods)
    expect(d.mealTypes).toEqual(['dinner'])
    expect(d.lines.filter((l) => !l.foodId)).toEqual([])
    expect(d.lines[6].grams).toBe(0)
    const r = recipeFromDraft(d, foods, 'josh')
    expect(r.nutrition.perServing.kcal).toBeGreaterThan(350)
    expect(r.nutrition.perServing.kcal).toBeLessThan(650)
    expect(r.profiles).toContain('gluten-free')
    expect(r.profiles).not.toContain('vegetarian')
    expect(r.origin).toBe('family')
  })
})
