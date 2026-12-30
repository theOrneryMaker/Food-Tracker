const FRACTIONS: [number, string][] = [
  [0, ''],
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [1 / 2, '½'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [1, ''],
]

/** 1.5 -> "1½", 0.333 -> "⅓", 2 -> "2". Rounds to the nearest kitchen fraction. */
export function formatQuantity(q: number): string {
  if (!isFinite(q) || q <= 0) return ''
  let whole = Math.floor(q)
  const rest = q - whole
  let best = FRACTIONS[0]
  for (const f of FRACTIONS) if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f
  if (best[0] === 1) whole += 1
  if (whole === 0 && best[1] === '') return '⅛' // tiny but non-zero
  return `${whole === 0 ? '' : whole}${best[1]}`
}

const NO_UNIT = new Set(['', 'each'])
const PLURALS: Record<string, string> = {
  cup: 'cups', clove: 'cloves', can: 'cans', sprig: 'sprigs', slice: 'slices', rib: 'ribs', bunch: 'bunches',
  pkg: 'pkgs', jar: 'jars', packet: 'packets', leaf: 'leaves', pint: 'pints', bag: 'bags',
}

/** "slices" for 4, "slice" for 1. */
export const unitFor = (quantity: number, unit: string) => (NO_UNIT.has(unit) ? '' : quantity > 1 ? (PLURALS[unit] ?? unit) : unit)

export function formatAmount(quantity: number, unit: string): string {
  const q = formatQuantity(quantity)
  if (!q) return ''
  return `${q} ${unitFor(quantity, unit)}`.trim()
}

export function round(n: number, digits = 0): number {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

/** "1,019": calories and other whole numbers people read. */
export const whole = (n: number) => Math.round(n).toLocaleString()

export function formatBatches(b: number): string {
  if (b === 1) return ''
  if (b === 0.5) return 'half batch'
  return `${formatQuantity(b)} batches`
}

/** "Keeps 4 days in the fridge · freezes well" */
export function storageText(r: { storage: { fridgeDays: number; freezes: boolean } }): string {
  const { fridgeDays: d, freezes } = r.storage
  const fridge = d === 0 ? 'Best made fresh' : d >= 30 ? 'Keeps for weeks' : `Keeps ${d} ${d === 1 ? 'day' : 'days'} in the fridge`
  return `${fridge} · ${freezes ? 'freezes well' : 'don’t freeze'}`
}

const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** "Mon–Wed", "Mon, Wed, Fri" */
export function dayRange(days: number[]): string {
  if (!days.length) return ''
  const consecutive = days.every((d, i) => i === 0 || d === days[i - 1] + 1)
  if (consecutive && days.length > 2) return `${SHORT_DAYS[days[0]]}–${SHORT_DAYS[days[days.length - 1]]}`
  return days.map((d) => SHORT_DAYS[d]).join(', ')
}
