/** Reading an ingredient line like "1 ½ cups all-purpose flour, sifted". */

export interface ParsedLine {
  /** The line as written. */
  text: string
  quantity: number
  /** Normalized unit ("cup", "tbsp", "g", "each"...), or "" for none. */
  unit: string
  /** What the food is, without amounts or preparation ("all-purpose flour"). */
  name: string
  /** Preparation and anything else ("sifted"). */
  note: string
  optional: boolean
}

const VULGAR: Record<string, number> = { '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875, '⅕': 0.2, '⅖': 0.4, '⅗': 0.6, '⅘': 0.8, '⅙': 1 / 6, '⅚': 5 / 6 }

/** Spellings of each unit, longest first so "fl oz" wins over "oz". */
const UNIT_WORDS: [string, string[]][] = [
  ['floz', ['fluid ounces', 'fluid ounce', 'fl. oz.', 'fl. oz', 'fl oz', 'floz']],
  ['tbsp', ['tablespoons', 'tablespoon', 'tbsps', 'tbsp', 'tbs', 'tbl', 'T']],
  ['tsp', ['teaspoons', 'teaspoon', 'tsps', 'tsp', 't']],
  ['cup', ['cups', 'cup', 'c']],
  ['oz', ['ounces', 'ounce', 'oz']],
  ['lb', ['pounds', 'pound', 'lbs', 'lb']],
  ['kg', ['kilograms', 'kilogram', 'kgs', 'kg']],
  ['g', ['grams', 'gram', 'gr', 'g']],
  ['ml', ['milliliters', 'millilitres', 'milliliter', 'millilitre', 'ml', 'mL']],
  ['l', ['liters', 'litres', 'liter', 'litre', 'l', 'L']],
  ['pint', ['pints', 'pint', 'pt']],
  ['quart', ['quarts', 'quart', 'qt']],
  ['gallon', ['gallons', 'gallon', 'gal']],
  ['clove', ['cloves', 'clove']],
  ['can', ['cans', 'can', 'tins', 'tin']],
  ['jar', ['jars', 'jar']],
  ['slice', ['slices', 'slice']],
  ['stick', ['sticks', 'stick']],
  ['pinch', ['pinches', 'pinch']],
  ['dash', ['dashes', 'dash']],
  ['bunch', ['bunches', 'bunch']],
  ['head', ['heads', 'head']],
  ['pkg', ['packages', 'package', 'pkgs', 'pkg', 'packets', 'packet', 'envelopes', 'envelope']],
  ['bag', ['bags', 'bag']],
  ['sprig', ['sprigs', 'sprig']],
  ['rib', ['ribs', 'rib', 'stalks', 'stalk']],
  ['leaf', ['leaves', 'leaf']],
  ['piece', ['pieces', 'piece']],
  ['large', ['large', 'lg']],
  ['medium', ['medium', 'med']],
  ['small', ['small', 'sm']],
]
const UNIT_LOOKUP: [RegExp, string][] = UNIT_WORDS.flatMap(([unit, words]) =>
  words.map((w) => {
    // Single letters ("t", "T", "c", "g", "l") only count with a dot or a space after them,
    // and "T" (tablespoon) is case sensitive.
    const esc = w.replace(/[.]/g, '\\.').replace(/ /g, '\\s*')
    const flags = w === 'T' || w === 't' || w === 'L' ? '' : 'i'
    return [new RegExp(`^${esc}(?:\\.|(?=[\\s,)]|$))`, flags), unit] as [RegExp, string]
  }),
).sort((a, b) => b[0].source.length - a[0].source.length)

const NUM = String.raw`(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?\s*[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚]|\d*\.\d+|\d+|[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚])`

function num(s: string): number {
  s = s.trim()
  let m = /^(\d+)\s+(\d+)\/(\d+)$/.exec(s)
  if (m) return +m[1] + +m[2] / +m[3]
  m = /^(\d+)\/(\d+)$/.exec(s)
  if (m) return +m[1] / +m[2]
  m = /^(\d+(?:\.\d+)?)?\s*([½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚])$/.exec(s)
  if (m) return (m[1] ? +m[1] : 0) + VULGAR[m[2]]
  return parseFloat(s)
}

const WORD_NUMBERS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, half: 0.5, dozen: 12 }

function takeUnit(s: string): [string, string] {
  for (const [re, unit] of UNIT_LOOKUP) {
    const m = re.exec(s)
    if (m) return [unit, s.slice(m[0].length).trim()]
  }
  return ['', s]
}

/** Read one ingredient line. Never fails: the worst case is no amount and the whole line as the name. */
export function parseLine(text: string): ParsedLine {
  let s = text.replace(/\u2044/g, '/').replace(/(\d)([½⅓⅔¼¾⅛⅜⅝⅞])/g, '$1 $2').replace(/\s+/g, ' ').trim()
  const notes: string[] = []
  let optional = /\boptional\b/i.test(s)
  // Leading bullets or checkboxes.
  s = s.replace(/^[-–•*▢□☐\s]+/, '')

  let quantity = 0
  const m = new RegExp(`^(${NUM})(?:\\s*(?:-|–|to|or)\\s*(${NUM}))?\\s*`).exec(s)
  if (m) {
    // A range ("2-3 cloves"): use the middle.
    quantity = m[2] ? (num(m[1]) + num(m[2])) / 2 : num(m[1])
    s = s.slice(m[0].length)
  } else {
    const w = /^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|half|dozen)\b\s*/i.exec(s)
    if (w) {
      quantity = WORD_NUMBERS[w[1].toLowerCase()]
      s = s.slice(w[0].length)
    }
  }

  // "(14.5 ounce) can tomatoes", "2 (8 oz) packages cream cheese": the size inside brackets.
  let size: { q: number; unit: string } | null = null
  const paren = new RegExp(`^\\((${NUM})\\s*-?\\s*([^)]*)\\)\\s*`).exec(s)
  if (paren) {
    const [u] = takeUnit(paren[2].trim())
    if (u) size = { q: num(paren[1]), unit: u }
    s = s.slice(paren[0].length)
  }

  let [unit, rest] = takeUnit(s)
  rest = rest.replace(/^of\s+/i, '')
  // "1 large egg": large/medium/small is a size of the item itself.
  if (size && (unit === 'can' || unit === 'jar' || unit === 'pkg' || unit === 'bag' || unit === '')) {
    if (quantity === 0) quantity = 1
    quantity *= size.q
    unit = size.unit
  }
  if (!m && quantity === 0 && unit) quantity = 1 // "pinch of salt"

  // Brackets and anything after the first comma are notes; so is "to taste" and the like.
  let name = rest.replace(/\(([^)]*)\)/g, (_, inner: string) => {
    if (inner.trim()) notes.push(inner.trim())
    return ' '
  })
  const comma = name.indexOf(',')
  if (comma >= 0) {
    notes.push(name.slice(comma + 1).trim())
    name = name.slice(0, comma)
  }
  name = name.replace(/\s+(?:to taste|as needed|for (?:serving|garnish|frying|the pan|brushing|dusting)|plus more.*|or more.*|divided)$/i, (x) => {
    notes.push(x.trim())
    return ''
  })
  // "15 oz. can tomatoes": the container word belongs to the amount.
  if (unit) name = name.replace(/^\s*(?:cans?|jars?|packages?|pkgs?|bags?|boxes?|bottles?|containers?)\s+(?:of\s+)?/i, '')
  name = name.replace(/\s+/g, ' ').replace(/^[\s,.-]+|[\s,.*-]+$/g, '')
  // Prices some sites add ("$0.18*") aren't notes worth keeping.
  const note = notes
    .map((n) => n.replace(/\$\s?\d+(?:\.\d+)?\**/g, '').replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s*,\s*,\s*/g, ', '))
    .filter(Boolean)
    .join(', ')
  return { text, quantity, unit, name: name || text, note, optional }
}
