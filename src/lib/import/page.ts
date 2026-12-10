/**
 * Reading a recipe out of a web page. Most recipe sites put a standard recipe block
 * (schema.org "Recipe", as JSON-LD) in their pages for Google. We read that block only,
 * so nothing is guessed; a page without one gets "couldn't find a recipe".
 */

export interface PageRecipe {
  name: string
  description: string
  servings: number | null
  /** e.g. "1 loaf" when the yield isn't a number of servings. */
  yieldText: string
  prepMinutes: number | null
  cookMinutes: number | null
  totalMinutes: number | null
  ingredients: string[]
  steps: string[]
  category: string[]
  cuisine: string
  url: string
  site: string
}

/** The text of every JSON-LD block in a page's HTML. */
export function jsonLdBlocks(html: string): string[] {
  const out: string[] = []
  const re = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi
  for (let m = re.exec(html); m; m = re.exec(html)) out.push(m[1])
  return out
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', frac12: '½', frac14: '¼', frac34: '¾', deg: '°', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' }

/** Plain text: HTML tags dropped, entities decoded, spaces tidied. */
export function clean(s: unknown): string {
  if (typeof s !== 'string') return ''
  return s
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (all, e: string) => {
      if (e[0] === '#') {
        const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
        return Number.isFinite(n) ? String.fromCodePoint(n) : all
      }
      return ENTITIES[e.toLowerCase()] ?? all
    })
    .replace(/\s+/g, ' ')
    .trim()
}

function isRecipe(x: unknown): x is Record<string, unknown> {
  if (!x || typeof x !== 'object') return false
  const t = (x as Record<string, unknown>)['@type']
  return t === 'Recipe' || (Array.isArray(t) && t.includes('Recipe'))
}

function findRecipeNode(x: unknown, depth = 0): Record<string, unknown> | null {
  if (!x || typeof x !== 'object' || depth > 6) return null
  if (isRecipe(x)) return x
  const kids = Array.isArray(x) ? x : [(x as Record<string, unknown>)['@graph'], (x as Record<string, unknown>).mainEntity, (x as Record<string, unknown>).mainEntityOfPage]
  for (const k of kids) {
    const r = findRecipeNode(k, depth + 1)
    if (r) return r
  }
  return null
}

/** ISO 8601 duration ("PT1H30M") to minutes. */
export function minutes(d: unknown): number | null {
  if (typeof d !== 'string') return null
  const m = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i.exec(d.trim())
  if (!m) return null
  const [, days, h, min, s] = m.map((v) => (v ? parseFloat(v) : 0))
  const total = Math.round(days * 1440 + h * 60 + min + s / 60)
  return total > 0 ? total : null
}

function list(x: unknown): unknown[] {
  return x == null ? [] : Array.isArray(x) ? x : [x]
}

function texts(x: unknown): string[] {
  return list(x).flatMap((v) => (typeof v === 'string' ? v.split(/,\s*/) : [])).map(clean).filter(Boolean)
}

/** Steps come as one string, a list of strings, HowToSteps, or HowToSections of steps. */
function steps(x: unknown): string[] {
  const out: string[] = []
  const walk = (v: unknown) => {
    if (typeof v === 'string') {
      // One long string: split it into lines or numbered steps.
      const parts = v.includes('\n') ? v.split(/\n+/) : [v]
      for (const p of parts) {
        const t = clean(p).replace(/^\d+[.)]\s+/, '')
        if (t) out.push(t)
      }
    } else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>
      if (o.itemListElement) {
        const name = clean(o.name)
        if (name && o['@type'] === 'HowToSection') out.push(`${name}:`)
        walk(o.itemListElement)
      } else walk(o.text ?? o.name)
    }
  }
  walk(x)
  return out
}

function servings(y: unknown): { n: number | null; text: string } {
  const all = list(y).map((v) => (typeof v === 'number' ? String(v) : clean(v))).filter(Boolean)
  for (const t of all) {
    const m = /(\d+(?:\.\d+)?)/.exec(t)
    if (m && !/\b(cups?|loaf|loaves|dozen|inch|pan|quarts?|pints?|oz|ounces?|pounds?|lbs?)\b/i.test(t)) return { n: Math.round(parseFloat(m[1])) || null, text: t }
  }
  return { n: null, text: all[0] ?? '' }
}

function readNode(node: Record<string, unknown>, url: string): PageRecipe | null {
  const ingredients = list(node.recipeIngredient ?? node.ingredients).map(clean).filter(Boolean)
  if (!ingredients.length) return null
  const y = servings(node.recipeYield)
  let site = ''
  try {
    site = new URL(url).hostname.replace(/^www\./, '')
  } catch {
    /* no address */
  }
  return {
    name: clean(node.name) || 'Imported recipe',
    description: clean(node.description),
    servings: y.n,
    yieldText: y.text,
    prepMinutes: minutes(node.prepTime),
    cookMinutes: minutes(node.cookTime),
    totalMinutes: minutes(node.totalTime),
    ingredients,
    steps: steps(node.recipeInstructions),
    category: texts(node.recipeCategory),
    cuisine: texts(node.recipeCuisine)[0] ?? '',
    url,
    site,
  }
}

/** The recipe in a page, from its JSON-LD blocks, or null when it has none. */
export function recipeFromBlocks(blocks: string[], url: string): PageRecipe | null {
  for (const b of blocks) {
    let data: unknown
    try {
      data = JSON.parse(b.trim().replace(/^<!--|-->$/g, ''))
    } catch {
      try {
        // Some sites leave raw line breaks inside strings.
        data = JSON.parse(b.replace(/[\n\r\t]+/g, ' '))
      } catch {
        continue
      }
    }
    const node = findRecipeNode(data)
    const r = node && readNode(node, url)
    if (r) return r
  }
  return null
}

/** The first web address in shared text ("Check this out https://…"). */
export function findUrl(text: string): string | null {
  const m = /https?:\/\/[^\s<>"']+/i.exec(text)
  return m ? m[0].replace(/[).,!?]+$/, '') : null
}
