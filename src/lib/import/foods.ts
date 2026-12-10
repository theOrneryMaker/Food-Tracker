/**
 * The food list for imported recipes: the hand-picked ingredient catalog the starter
 * recipes use, then the rest of USDA SR28. Both come from src/data/foods.json
 * (tools/recipe-pool/foods.py), loaded only when someone imports a recipe.
 */

export interface Food {
  /** Catalog key ("chicken_breast") or "usda:<NDB number>". */
  id: string
  name: string
  aisle: string | null
  flags: string[]
  /** kcal, protein, carbs, fat, fiber per 100 g. */
  per100: [number, number, number, number, number]
  /** Grams for one of each unit ("cup", "tbsp", "each", "large"...). */
  units: Record<string, number>
  catalog: boolean
  /** Lower-case words used for matching. */
  words: string[]
  /** The words that say what the food is ("rice" in "rice vinegar" isn't one; "vinegar" is). */
  head: string[]
}

const CHEESES = /mozzarella|parmesan|cheddar|feta|swiss|provolone|ricotta|colby|oaxaca|italian cheese|monterey|pepper jack|gouda|gruyere/
// USDA names that start with a group rather than the food ("Nuts, walnuts", "Spices, cumin").
const GROUP_WORDS = new Set(['nut', 'spice', 'seed', 'bean', 'sugar', 'syrup', 'cereal', 'snack', 'sauce', 'soup', 'fish', 'crustacean', 'mollusk', 'beverage', 'candy', 'cheese', 'pasta', 'noodle', 'bread', 'cracker', 'cookie', 'game', 'lamb', 'veal', 'beef', 'pork', 'chicken', 'turkey', 'egg', 'vegetable', 'fruit', 'pepper', 'squash', 'lettuce', 'mushroom', 'onion', 'cabbage', 'pea', 'lentil', 'rice', 'wheat', 'flour', 'corn', 'oat', 'milk', 'cream', 'yogurt', 'butter', 'salad dressing', 'dressing', 'seasoning', 'condiment'])

type FoodsFile = {
  catalog: [string, string, string | null, string[], number[], Record<string, number>][]
  usda: [string, string, string, number, number, number, number, number, (string | number)[]][]
}

const STOP = new Set(
  ('and or of the a an with without for to in into on at from about plus more each fresh freshly large medium small extra ' +
    'chopped diced minced sliced thinly thickly finely roughly coarsely cut halved quartered peeled seeded cored trimmed ' +
    'packed lightly loosely softened melted cold warm room temperature divided optional taste needed garnish serving ' +
    'inch inches pieces piece cubes cubed shredded grated crushed ground boneless skinless good quality store bought ' +
    'homemade organic preferably such as like approximately').split(' '),
)
// Words that change what a food is: kept for matching even though they look like preparation.
const KEEP = new Set(['ground', 'shredded', 'grated', 'diced', 'crushed', 'boneless', 'skinless'])

/** Simple English singular: "tomatoes" -> "tomato", "berries" -> "berry". */
export function singular(w: string): string {
  if (w.length <= 3) return w
  if (w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.endsWith('oes') || /(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2)
  if (w.endsWith('ves') && w !== 'olives' && w !== 'chives') return w.slice(0, -3) + 'f'
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}

const SYNONYMS: [RegExp, string][] = [
  [/\bscallions?\b|\bspring onions?\b/g, 'green onion'],
  [/\bevoo\b|\bextra[- ]virgin olive oil\b/g, 'olive oil'],
  [/\ball[- ]purpose\b/g, 'all-purpose'],
  [/\bplain flour\b/g, 'all-purpose flour'],
  [/\bcaster sugar\b|\bwhite sugar\b/g, 'granulated sugar'],
  [/\bconfectioners'? sugar\b|\bicing sugar\b/g, 'powdered sugar'],
  [/\bcoriander leaves\b/g, 'cilantro'],
  [/\bbell peppers?\b/g, 'bell pepper'],
  [/\bchicken stock\b/g, 'chicken broth'],
  [/\bbeef stock\b/g, 'beef broth'],
  [/\bvegetable stock\b/g, 'vegetable broth'],
  [/\bgarbanzo beans?\b/g, 'chickpeas'],
  [/\bheavy whipping cream\b|\bdouble cream\b/g, 'heavy cream'],
  [/\bsea salt\b|\btable salt\b|\bfine salt\b/g, 'salt'],
]

export function words(s: string): string[] {
  let t = s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  for (const [re, to] of SYNONYMS) t = t.replace(re, to)
  return t
    .replace(/[^a-z0-9%\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w && (!STOP.has(w) || KEEP.has(w)) && !/^\d+$/.test(w))
    .map(singular)
    .filter((w, i, all) => all.indexOf(w) === i)
}

// USDA food groups -> grocery aisle and diet flags.
const GROUP_AISLE: Record<string, string> = {
  '01': 'Dairy & Eggs', '02': 'Spices & Seasonings', '04': 'Pantry: Oils & Vinegars', '05': 'Meat & Seafood', '06': 'Condiments & Sauces',
  '07': 'Meat & Seafood', '08': 'Pantry: Grains, Pasta & Beans', '09': 'Produce', '10': 'Meat & Seafood', '11': 'Produce',
  '12': 'Snacks, Nuts & Dried Fruit', '13': 'Meat & Seafood', '14': 'Other', '15': 'Meat & Seafood', '16': 'Pantry: Grains, Pasta & Beans',
  '17': 'Meat & Seafood', '18': 'Bakery & Bread', '19': 'Baking', '20': 'Pantry: Grains, Pasta & Beans', '22': 'Frozen', '25': 'Snacks, Nuts & Dried Fruit',
}

function usdaAisle(group: string, desc: string): string {
  const d = desc.toLowerCase()
  if (/\bfrozen\b/.test(d) && ['09', '11', '22'].includes(group)) return 'Frozen'
  if (/\bcanned\b/.test(d) && ['09', '11', '16'].includes(group)) return 'Pantry: Canned & Jarred'
  return GROUP_AISLE[group] ?? 'Other'
}

function usdaFlags(group: string, desc: string): string[] {
  const d = desc.toLowerCase()
  const f = new Set<string>()
  if (group === '01') f.add(/\begg\b/.test(d) ? 'egg' : 'dairy')
  if (['05', '07', '10', '13', '17'].includes(group)) f.add('meat')
  if (group === '05') f.add('poultry')
  if (group === '10' || /\bpork\b|\bham\b|\bbacon\b/.test(d)) f.add('pork')
  if (group === '15') f.add(/shrimp|crab|lobster|clam|oyster|mussel|scallop|crayfish|squid|octopus/.test(d) ? 'shellfish' : 'fish')
  if (/\bchicken\b|\bbeef\b|\bturkey\b/.test(d) && group === '06') f.add('meat')
  if (/\bwheat\b|\bbarley\b|\brye\b|\bbread\b|\bpasta\b|\bspaghetti\b|\bmacaroni\b|\bnoodle|\bcouscous\b|\bsoy sauce\b|\bcracker|\bcookie|\bcake\b|\bpie\b|\bmuffin|\bbiscuit|\btortilla.*flour|flour(?!.*\b(rice|corn|potato|almond|coconut|soy)\b)/.test(d) && !/\brice noodle|\bgluten-free\b/.test(d)) f.add('gluten')
  if (/\bmilk\b|\bcheese\b|\bbutter\b(?!.*\bpeanut\b)|\bcream\b|\byogurt\b/.test(d) && group !== '01' && !/\bcoconut\b|\bpeanut butter\b|\bsoy\b|\balmond\b/.test(d)) f.add('dairy')
  if (/\begg\b/.test(d) && group !== '01') f.add('egg')
  if (/\bsoy|\btofu\b|\bedamame\b|\bmiso\b|\btempeh\b/.test(d)) f.add('soy')
  if (/\bpeanut/.test(d)) f.add('peanut')
  if (group === '12' && /\balmond|\bwalnut|\bpecan|\bcashew|\bpistachio|\bhazelnut|\bmacadamia|\bbrazil/.test(d)) f.add('tree_nut')
  if (/\bsesame|\btahini/.test(d)) f.add('sesame')
  if (/\bhoney\b/.test(d)) f.add('honey')
  if (/\boat/.test(d)) f.add('oats')
  return [...f]
}

/** "1 cup, chopped" -> ["cup", 1]; "0.5 cup" -> ["cup", 0.5]; "1 large" -> ["large", 1]. */
export function usdaUnit(desc: string): [string, number] | null {
  const m = /^(\d+(?:\.\d+)?|\d+\/\d+)\s+([a-z. ]+?)(?:\s*\(|,|$)/i.exec(desc.trim())
  if (!m) return null
  const amount = m[1].includes('/') ? +m[1].split('/')[0] / +m[1].split('/')[1] : parseFloat(m[1])
  const w = m[2].toLowerCase().trim()
  const unit =
    /^fl\.? ?oz/.test(w) ? 'floz' : /^cups?$/.test(w) ? 'cup' : /^tbsp|^tablespoon/.test(w) ? 'tbsp' : /^tsp|^teaspoon/.test(w) ? 'tsp'
    : /^oz|^ounce/.test(w) ? 'oz' : /^large|^extra large|^jumbo/.test(w) ? 'large' : /^medium/.test(w) ? 'medium' : /^small/.test(w) ? 'small'
    : /^cloves?$/.test(w) ? 'clove' : /^slices?$/.test(w) ? 'slice' : /^stalks?$|^ribs?$/.test(w) ? 'rib' : /^sticks?$/.test(w) ? 'stick'
    : /^pieces?$|^each$|^fruit$|^whole$|^item$|^pepper$|^onion$|^potato$|^tomato$|^carrot$|^banana$|^apple$|^egg$/.test(w) ? 'each'
    : /^packages?$|^pkg|^packet|^envelope/.test(w) ? 'pkg' : /^cans?$/.test(w) ? 'can' : /^leaf|^leaves$/.test(w) ? 'leaf'
    : /^sprigs?$/.test(w) ? 'sprig' : /^head/.test(w) ? 'head' : /^pinch|^dash/.test(w) ? 'pinch' : ''
  return unit && amount > 0 ? [unit, amount] : null
}

/** "Rice crackers" -> [cracker]; "Nuts, walnuts" -> [nut, walnut]. */
function usdaHead(desc: string): string[] {
  const parts = desc.split(',')
  const first = words(parts[0])
  if (first.length === 1 && GROUP_WORDS.has(first[0])) return [first[0], ...words(parts[1] ?? '')]
  return first.slice(-1)
}

let loaded: Food[] | null = null
let loading: Promise<Food[]> | null = null

export function loadFoods(): Promise<Food[]> {
  if (loaded) return Promise.resolve(loaded)
  loading ??= import('../../data/foods.json').then((mod) => {
    const data = (mod.default ?? mod) as unknown as FoodsFile
    const foods: Food[] = []
    for (const [key, name, aisle, flags, per100, units] of data.catalog) {
      const main = words(name.split(/[(,]/)[0])
      const extra = aisle === 'Dairy & Eggs' && CHEESES.test(name) ? ' cheese' : ''
      foods.push({
        id: key, name, aisle, flags, per100: per100 as Food['per100'], units, catalog: true,
        words: words(`${name} ${key.replace(/_/g, ' ')}${extra}`), head: main.slice(-1),
      })
    }
    for (const [ndb, desc, group, kcal, p, c, f, fiber, weights] of data.usda) {
      const units: Record<string, number> = {}
      for (let i = 0; i + 1 < weights.length; i += 2) {
        const u = usdaUnit(String(weights[i]))
        if (u && !(u[0] in units)) units[u[0]] = +weights[i + 1] / u[1]
      }
      foods.push({
        id: `usda:${ndb}`, name: desc, aisle: usdaAisle(group, desc), flags: usdaFlags(group, desc),
        per100: [kcal, p, c, f, fiber], units, catalog: false, words: words(desc.split(',').slice(0, 3).join(' ')),
        head: usdaHead(desc),
      })
    }
    loaded = foods
    return foods
  })
  return loading
}

export function foodById(foods: Food[], id: string): Food | undefined {
  return foods.find((f) => f.id === id)
}

const PLAIN = /\braw\b|\bfresh\b|\bunprepared\b/
const PROCESSED = /\bcooked\b|\bboiled\b|\broasted\b|\bfried\b|\bbaked\b|\bbraised\b|\bstewed\b|\bgrilled\b|\bbroiled\b|\bdehydrated\b|\bprepared\b|\bimitation\b|\binfant\b|\bbabyfood\b|\blow sodium\b|\breduced\b|\bwith salt\b|\bmicrowaved\b|\bsubstitute\b|\bdried\b(?=.*\begg\b)|\begg\b.*\bdried\b/

/** How well a food fits the words of an ingredient name, 0 to about 1.3. */
function score(q: string[], qText: string, food: Food): number {
  if (!q.length) return 0
  const fw = food.words
  let hit = 0
  for (const w of q) if (fw.includes(w)) hit += 1
  if (!hit) return 0
  // The main word (usually last: "olive oil", "chicken breast") matters most.
  const head = q[q.length - 1]
  const headHit = fw.includes(head)
  let s = (2 * hit) / (q.length + Math.min(fw.length, q.length + 4)) + (headHit ? 0.25 : -0.2)
  // "rice vinegar" isn't rice: the food's own main word should be in the name.
  if (food.head.length && !food.head.some((w) => q.includes(w))) s -= food.catalog ? 0.35 : 0.2
  if (food.catalog) s += 0.2
  else {
    const d = food.name.toLowerCase()
    // USDA lists the food first: "Onions, raw". Prefer entries that start with the main word.
    const first = words(d.split(',')[0])
    if (first.includes(head)) s += 0.15
    if (PLAIN.test(d)) s += 0.05
    if (PROCESSED.test(d) && !PROCESSED.test(qText)) s -= 0.15
    s -= Math.max(0, d.split(',').length - 3) * 0.02
  }
  return s
}

/** Foods that best fit an ingredient name, best first. */
export function searchFoods(foods: Food[], name: string, limit = 8): { food: Food; score: number }[] {
  const q = words(name)
  const qText = name.toLowerCase()
  const out: { food: Food; score: number }[] = []
  for (const food of foods) {
    const s = score(q, qText, food)
    if (s > 0.35) out.push({ food, score: s })
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit)
}

/** The best food for an ingredient name, or null when nothing fits well enough to count it. */
export function matchFood(foods: Food[], name: string, quantity = 0, unit = ''): Food | null {
  const found = searchFoods(foods, name, 5).filter((x) => x.score >= 0.7)
  if (!found.length) return null
  // Among close matches, prefer one we can weigh in the recipe's unit.
  const weighable = unit && found.find((x) => x.score >= found[0].score - 0.2 && gramsFor(x.food, quantity || 1, unit)?.guess === false)
  return (weighable || found[0]).food
}

const MASS: Record<string, number> = { g: 1, kg: 1000, oz: 28.3495, lb: 453.592 }
// Volumes in cups.
const VOLUME: Record<string, number> = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48, ml: 1 / 236.6, l: 1000 / 236.6, floz: 1 / 8, pint: 2, quart: 4, gallon: 16, pinch: 1 / 768, dash: 1 / 384 }
const COUNT_ALIASES: Record<string, string[]> = {
  '': ['each', 'medium', 'large', 'small', 'piece'], each: ['each', 'medium', 'large', 'small', 'piece'], piece: ['piece', 'each', 'medium'],
  medium: ['medium', 'each', 'large'], large: ['large', 'each', 'medium'], small: ['small', 'each', 'medium'],
  stick: ['stick'], rib: ['rib', 'each'], clove: ['clove', 'each'], slice: ['slice'],
}

export interface Grams {
  grams: number
  /** True when the weight is a rough guess (a volume of something we have no weight for). */
  guess: boolean
}

/** Grams for an amount of a food, or null when the unit can't be turned into a weight. */
export function gramsFor(food: Food, quantity: number, unit: string): Grams | null {
  if (!quantity) return { grams: 0, guess: false }
  if (unit in MASS) return { grams: quantity * MASS[unit], guess: false }
  const u = food.units
  if (unit === 'stick' && !u.stick && /butter|margarine/.test(food.name.toLowerCase())) return { grams: quantity * 113, guess: false }
  if (unit in u) return { grams: quantity * u[unit], guess: false }
  if (unit in VOLUME) {
    const cups = quantity * VOLUME[unit]
    if (u.cup) return { grams: cups * u.cup, guess: false }
    if (u.tbsp) return { grams: cups * 16 * u.tbsp, guess: false }
    if (u.tsp) return { grams: cups * 48 * u.tsp, guess: false }
    if (u.floz) return { grams: cups * 8 * u.floz, guess: false }
    return { grams: cups * 236.6, guess: true } // like water
  }
  for (const alt of COUNT_ALIASES[unit] ?? []) if (alt in u) return { grams: quantity * u[alt], guess: alt !== unit && unit !== '' && unit !== 'each' }
  return null
}

/** kcal, protein, carbs, fat, fiber for a weight of a food. */
export function nutrientsFor(food: Food, grams: number): [number, number, number, number, number] {
  return food.per100.map((v) => (v * grams) / 100) as [number, number, number, number, number]
}
