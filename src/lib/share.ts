import type { Recipe } from '../types'
import { formatAmount, round } from './format'

/** One ingredient's amount, scaled by `factor` (1 = as written in the recipe). */
export function amountText(i: Recipe['ingredients'][number], factor: number): string {
  if (factor === 1 && i.displayQuantity) return `${i.displayQuantity} ${i.unit === 'each' ? '' : i.unit}`.trim()
  return formatAmount(i.quantity * factor, i.unit)
}

/**
 * A recipe written out as plain text, for the phone's Share menu (texts, email…).
 * Amounts are scaled to `servings`; the steps keep their original wording.
 */
export function recipeText(r: Recipe, servings: number = r.servings): string {
  const factor = servings / r.servings
  const time = r.prepMinutes + r.cookMinutes
  const lines = [r.name, '']
  const facts = [`Serves ${round(servings, 1)}`]
  if (time > 0) facts.push(`${time} min`)
  if (r.nutrition.perServing.kcal > 0) facts.push(`${round(r.nutrition.perServing.kcal)} kcal per serving`)
  lines.push(facts.join(' · '), '', 'INGREDIENTS')
  for (const i of r.ingredients) {
    const amt = amountText(i, factor)
    lines.push(`- ${amt ? `${amt} ` : ''}${i.name}${i.note ? `, ${i.note}` : ''}${i.optional ? ' (optional)' : ''}`)
  }
  lines.push('', 'STEPS')
  r.steps.forEach((s, idx) => lines.push(`${idx + 1}. ${s}`))
  if (factor !== 1) lines.push('', `Amounts are scaled from ${r.servings} servings; the steps say the original amounts.`)
  if (r.notes) lines.push('', `Note: ${r.notes}`)
  if (r.sourceUrl) lines.push('', `From: ${r.sourceUrl}`)
  return lines.join('\n')
}
