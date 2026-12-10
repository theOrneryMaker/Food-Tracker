import { describe, expect, it } from 'vitest'
import { dishFor } from './dish'

describe('dishFor', () => {
  it.each([
    ['Black Bean & Egg Breakfast Burritos', 'wrap'],
    ['Chickpea & Spinach Coconut Curry', 'soup'],
    ['Honey-Garlic Salmon with Roasted Broccoli', 'fish'],
    ['Berry Overnight Oats', 'oats'],
    ['Spaghetti with Meat Sauce', 'pasta'],
    ['Crispy Black Bean Tacos', 'taco'],
    ['Greek Chicken Salad', 'salad'],
    ['Sheet-Pan Lemon Chicken, Potatoes & Green Beans', 'tray'],
    ['Mississippi Pot Roast', 'steak'],
    ['Western NC Barbecue Sauce', 'sauce'],
    ['Slow Cooker Chicken Burrito Bowls', 'rice'],
    ['Something Unusual', 'plate'],
  ])('%s → %s', (name, dish) => expect(dishFor({ name })).toBe(dish))
})
