import type { Recipe } from '../types'
import { dishFor, type Dish } from '../lib/dish'

const BOWL = 'M3 11.5h18a9 9 0 0 1-18 0zM8.5 20.5h7'
const PATHS: Record<Dish, string> = {
  wrap: 'M6.5 20.5a3 3 0 0 1-3-3L15 6a4 4 0 0 1 5.6 5.6L9.5 20.5a3 3 0 0 1-3 0zM15 6l3 3M9.5 12.5l2 2M12.5 9.5l2 2',
  taco: 'M3 17a9 9 0 0 1 18 0zM6.5 13c1-1 2-1 3 0s2 1 3 0 2-1 3 0',
  pizza: 'M4 5c5-2 11-2 16 0L12 21zM5.5 8.5c4-1.3 9-1.3 13 0M10 11h.01M14 13h.01M12 16h.01',
  burger: 'M4 10a8 5 0 0 1 16 0zM3.5 13h17M4 16h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM9 7.5h.01M13 6.5h.01',
  sandwich: 'M3 10l9-6 9 6zM4 13h16M5 16h14v3H5zM6 13l2 3M12 13l-1.5 3M17 13l1 3',
  pasta: `${BOWL}M9 11.5c0-3 2-5 1-8M13 11.5c0-3 2-5 1-8M7.5 14c2.5 1.2 6.5 1.2 9 0`,
  noodles: `${BOWL}M14 3L9 10M19 4l-7 6M7 14.5c1.5 1 3 1 4.5 0s3-1 4.5 0`,
  rice: `${BOWL}M14 3L9 10M19 4l-7 6M8 9.5h.01M10.5 9h.01`,
  soup: `${BOWL}M9 8.5c0-1.5 1.2-1.8 1.2-3.3M13 8.5c0-1.5 1.2-1.8 1.2-3.3M7 14.5c1.5 1 3 1 4.5 0s3-1 4.5 0`,
  salad: `${BOWL}M8 11.5c-1-3 1-6 4-6.5 0 3-1.5 5.5-4 6.5zM12.5 11.5c.5-2.5 3-4.5 6-4-1 2.5-3 4-6 4z`,
  fish: 'M2.5 12c3-5 10-6.5 14.5-1.5L21 7.5v9L17 13.5C12.5 18.5 5.5 17 2.5 12zM7.5 11.2v.1M11 9.5c.8 1.6.8 3.4 0 5',
  shrimp: 'M18 6a7 7 0 0 1-7 13H8M18 6c-4 0-7 2.5-7 6M18 6l2-2M18 6l3 1M8 19l-3 1.5M8 19l-2-2.5M13 10l2.5 1.5M12 13.5l2.5.5',
  egg: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  pancakes: 'M4 9c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 9v3c0 1.7 3.6 3 8 3s8-1.3 8-3V9M4 12v3c0 1.7 3.6 3 8 3s8-1.3 8-3v-3M11 6.5l1.5 2',
  oats: `${BOWL}M7 11.5c.5-2 2-3 3.5-2M12 11.5c.5-2.5 3-3.5 5-2M10.5 7.5h.01M14 7h.01`,
  smoothie: 'M7 7h10l-1.5 14h-7zM6 7h12M13 7l2.5-4.5h3M7.5 12h9',
  tray: 'M3 9h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM1.5 9h21M7 13h.01M11 14h.01M15 12.5h.01M17 15h.01',
  skillet: 'M3 12a7 7 0 0 0 14 0zM2 12h16M17 12h5M8 9c0-1 1-1.5 1-2.5M12 9c0-1 1-1.5 1-2.5',
  drumstick: 'M15 3.5a5.5 5.5 0 0 1 0 11c-1 0-2-.3-2.7-.8l-3.3 3.3a2 2 0 1 1-2.8 2.4 2 2 0 1 1 2.4-2.8l3.3-3.3A5.5 5.5 0 0 1 15 3.5z',
  steak: 'M5 9c1-4 6-5.5 10-4.5s6 4 5 8-4 7-9 6.5S4 13 5 9zM9 10.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM14.5 15.5l2-1',
  veg: 'M14 10l-9 9M14 10a4 4 0 0 0 5.5-5.5M14 10a4 4 0 0 1-1-5.5c2-.5 4 0 5.5 0M8 16l-2-2M11 13l-2-2',
  fruit: 'M12 7c-3-2.5-8-1-8 4.5S8 21 12 19c4 2 8-2 8-7.5S15 4.5 12 7zM12 7c0-2 1-3.5 3-4.5',
  bread: 'M4 11a4 4 0 0 1 2-7.5h12A4 4 0 0 1 20 11v8H4zM9 9v6M13 9v6',
  sauce: 'M9 3h6v3H9zM8 6h8l1 4v10a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V10zM7 13h10',
  plate: 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM2.5 4v5M4.25 4v5M2.5 9h1.75M3.4 9v11M21 4c1.5 2 1.5 5 0 6v10',
}

/** Meal colors: breakfast amber, lunch green, dinner tomato, snack blue. */
export type MealTone = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'neutral' | 'print'

export function DishIcon({ recipe, tone = 'neutral', size = 28 }: { recipe: Pick<Recipe, 'name'>; tone?: MealTone; size?: number }) {
  return (
    <span className={`dish tone-${tone}`} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <path d={PATHS[dishFor(recipe)]} />
      </svg>
    </span>
  )
}

export function toneFor(meal: string): MealTone {
  return meal === 'breakfast' || meal === 'lunch' || meal === 'dinner' || meal === 'snack' ? meal : 'neutral'
}
