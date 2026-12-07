/**
 * The "no chains, no fast food" rule.
 * A place is skipped when Google calls it fast food (or not really a restaurant),
 * when its name matches a known chain, or when the same name shows up at 3+ spots nearby.
 * Anything that slips through can be removed by hand with "Not for us".
 */

/** Names of national and big regional chains, written the way normalizeName() leaves them. */
export const CHAIN_NAMES = [
  // fast food and fast casual
  'mcdonalds', 'burger king', 'wendys', 'taco bell', 'kfc', 'kentucky fried chicken', 'popeyes', 'chick fil a',
  'subway', 'jersey mikes', 'jimmy johns', 'firehouse subs', 'potbelly', 'quiznos', 'arbys', 'sonic', 'sonic drive in',
  'dairy queen', 'hardees', 'carls jr', 'jack in the box', 'white castle', 'krystal', 'checkers', 'rallys',
  'five guys', 'shake shack', 'smashburger', 'in n out', 'whataburger', 'culvers', 'steak n shake', 'freddys',
  'wingstop', 'buffalo wild wings', 'bww', 'zaxbys', 'raising canes', 'bojangles', 'church s chicken', 'churchs chicken',
  'el pollo loco', 'pollo tropical', 'chipotle', 'qdoba', 'moes southwest grill', 'baja fresh', 'del taco', 'taco john s', 'taco johns',
  'panda express', 'pei wei', 'pf changs', 'noodles and company', 'noodles company', 'panera', 'panera bread', 'cosi',
  'au bon pain', 'sweetgreen', 'cava', 'zoes kitchen', 'nothing bundt cakes', 'mcalisters', 'jasons deli', 'schlotzskys',
  'pizza hut', 'dominos', 'papa johns', 'little caesars', 'papa murphys', 'marcos pizza', 'hungry howies', 'sbarro',
  'mod pizza', 'blaze pizza', 'pieology', 'jets pizza', 'round table pizza', 'cicis', 'chuck e cheese', 'godfathers pizza',
  'starbucks', 'dunkin', 'dunkin donuts', 'tim hortons', 'krispy kreme', 'peets coffee', 'dutch bros', 'caribou coffee',
  'tropical smoothie', 'smoothie king', 'jamba', 'auntie annes', 'cinnabon', 'wawa', 'sheetz', 'quiktrip', '7 eleven',
  'long john silvers', 'captain ds', 'a w', 'nathans', 'portillos', 'chicken salad chick', 'slim chickens', 'dave s hot chicken', 'daves hot chicken',
  'tijuana flats', 'torchys tacos', 'cook out', 'cookout', 'bobs burgers and brew',
  // sit-down chains
  'applebees', 'chilis', 'olive garden', 'red lobster', 'outback steakhouse', 'longhorn steakhouse', 'texas roadhouse',
  'red robin', 'tgi fridays', 'fridays', 'ruby tuesday', 'cracker barrel', 'bob evans', 'dennys', 'ihop', 'waffle house',
  'perkins', 'friendlys', 'golden corral', 'olive garden italian kitchen', 'carrabbas', 'bonefish grill', 'macaroni grill',
  'romanos macaroni grill', 'buca di beppo', 'maggianos', 'the cheesecake factory', 'cheesecake factory', 'bj s restaurant', 'bjs restaurant',
  'yard house', 'p f changs', 'benihana', 'kona grill', 'hooters', 'twin peaks', 'bar louie', 'miller s ale house', 'millers ale house',
  'hard rock cafe', 'rainforest cafe', 'dave and busters', 'dave busters', 'logans roadhouse', 'saltgrass steak house',
  'ruths chris', 'mortons', 'flemings', 'capital grille', 'the capital grille', 'longhorn', 'outback', 'chuys', 'on the border',
  'abuelos', 'uncle julios', 'el torito', 'chevys', 'famous daves', 'sonny s bbq', 'sonnys bbq', 'dickeys barbecue pit', 'dickeys',
  'mission bbq', 'first watch', 'another broken egg', 'snooze', 'denny s', 'huddle house', 'shoneys', 'eat n park',
  'old country buffet', 'hometown buffet', 'ryans', 'k and w cafeteria', 'piccadilly', 'luby s', 'lubys', 'zoes',
  'firebirds', 'seasons 52', 'eddie v s', 'twin peaks', 'joe s crab shack', 'joes crab shack', 'bubba gump', 'landrys',
  'olive garden restaurant', 'mellow mushroom', 'cpk', 'california pizza kitchen', 'uno pizzeria', 'pizzeria uno', 'bertuccis',
  'ruby s diner', 'steak and shake', 'golden chick', 'black bear diner', 'village inn', 'marie callenders', 'bakers square',
  'hibachi grill supreme buffet', 'cici s pizza', 'fazolis', 'zaxby s', 'the habit', 'habit burger', 'fuddruckers',
  'tupelo honey', 'chopt', 'just salad', 'dig', 'honeygrow', 'roti', 'piada', 'which wich', 'potbelly sandwich shop',
]

/** Google place types that mean fast food or not really a sit-down meal. */
export const SKIP_TYPES = new Set([
  'fast_food_restaurant', 'coffee_shop', 'donut_shop', 'ice_cream_shop', 'dessert_shop', 'juice_shop',
  'bagel_shop', 'convenience_store', 'gas_station', 'grocery_store', 'supermarket', 'food_court', 'vending_machine',
])

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/^the /, '')
    .trim()
}

const CHAIN_SET = CHAIN_NAMES.map(normalizeName)

export function isKnownChain(name: string): boolean {
  const n = normalizeName(name)
  return CHAIN_SET.some((c) => n === c || n.startsWith(c + ' '))
}

export interface RawPlace {
  id: string
  name: string
  types: string[]
  primaryType?: string
}

/** Splits places into keep and skip. Names seen at `repeatLimit`+ locations count as chains. */
export function filterChains<T extends RawPlace>(places: T[], repeatLimit = 3): { keep: T[]; skipped: T[] } {
  const counts = new Map<string, number>()
  for (const p of places) {
    const n = normalizeName(p.name)
    counts.set(n, (counts.get(n) ?? 0) + 1)
  }
  const keep: T[] = []
  const skipped: T[] = []
  for (const p of places) {
    const n = normalizeName(p.name)
    const fast = (p.primaryType && SKIP_TYPES.has(p.primaryType)) || p.types.includes('fast_food_restaurant')
    if (fast || isKnownChain(p.name) || (counts.get(n) ?? 0) >= repeatLimit) skipped.push(p)
    else keep.push(p)
  }
  return { keep, skipped }
}
