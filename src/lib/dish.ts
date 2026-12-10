import type { Recipe } from '../types'

/** Which line drawing stands for a recipe, picked from words in its name. */
export type Dish =
  | 'wrap' | 'taco' | 'pizza' | 'burger' | 'sandwich' | 'pasta' | 'noodles' | 'rice' | 'soup' | 'salad'
  | 'fish' | 'shrimp' | 'egg' | 'pancakes' | 'oats' | 'smoothie' | 'tray' | 'skillet' | 'drumstick' | 'steak'
  | 'veg' | 'fruit' | 'bread' | 'sauce' | 'plate'

const RULES: [Dish, RegExp][] = [
  ['veg', /roasted chickpeas|edamame|baked potato|peppers \(/],
  ['wrap', /shawarma/],
  ['taco', /\btacos?\b|quesadilla|nachos|tostada/],
  ['rice', /burrito bowl/],
  ['wrap', /burrito|\bwraps?\b|enchilada|fajita/],
  ['pizza', /pizza|flatbread/],
  ['burger', /burger|sloppy joe|sliders?\b/],
  ['smoothie', /smoothie|shake\b/],
  ['pancakes', /pancake|waffle|french toast|crepe/],
  ['oats', /\boat|oatmeal|parfait|granola|porridge|cottage cheese|yogurt/],
  ['egg', /\beggs?\b|scramble|omelet|frittata|quiche|egg muffin/],
  ['sandwich', /sandwich|\btoast\b|panini|\bsub\b|hoagie|blt/],
  ['soup', /soup|chili|stew|chowder|curry|bisque|gumbo|ramen|pho/],
  ['noodles', /noodle|lo mein|chow mein|pad thai|udon|soba|zoodle|zucchini noodle/],
  ['pasta', /pasta|spaghetti|linguine|fettuccine|penne|rigatoni|riggies|tortellini|ravioli|lasagna|mac and|mac &|macaroni|ziti|gnocchi/],
  ['rice', /\brice\b|risotto|bowls?\b|stir-fry|stir fry|teriyaki|bibimbap|poke/],
  ['salad', /salad|slaw|lettuce/],
  ['shrimp', /shrimp|prawn|scallop/],
  ['fish', /salmon|\bcod\b|tilapia|tuna|fish|halibut|trout|mahi/],
  ['tray', /sheet-pan|sheet pan|traybake|casserole|bake\b|baked/],
  ['skillet', /skillet|hash|stir|saute|sauté/],
  ['drumstick', /chicken|turkey|wings?\b|thighs?/],
  ['steak', /steak|beef|pork|roast|ribs?\b|burnt ends|brisket|meatball|meatloaf|kielbasa|sausage|ham\b|lamb/],
  ['sauce', /sauce|dressing|aioli|dip\b|salsa|pesto|gravy|marinade|vinaigrette/],
  ['bread', /bread|muffin|biscuit|cornbread|roll\b|bagel/],
  ['fruit', /apple|banana|berr|fruit|peach|pineapple|grape|melon/],
  ['veg', /bean|broccoli|asparagus|veg|carrot|potato|squash|tomato|pickle|green/],
]

export function dishFor(recipe: Pick<Recipe, 'name'>): Dish {
  const name = recipe.name.toLowerCase()
  for (const [dish, re] of RULES) if (re.test(name)) return dish
  return 'plate'
}
