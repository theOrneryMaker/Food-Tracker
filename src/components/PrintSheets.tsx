import { useLayoutEffect, useRef } from 'react'
import type { WeekPlan } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS } from '../types'
import { getRecipe, profileLabel } from '../lib/recipes'
import { plannedRecipes } from '../lib/planner'
import { formatAmount, formatBatches, round } from '../lib/format'

export type PrintMode = 'menu' | 'recipes'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** Half-page portrait calendar: days across, meals down. */
export function PrintMenu({ plan }: { plan: WeekPlan }) {
  const days = plan.days.map((d, i) => ({ ...d, i })).filter((d) => d.enabled && Object.keys(d.meals).length > 0)
  const meals = PLANNABLE_MEALS.filter((m) => days.some((d) => d.meals[m]))
  return (
    <section className="print-sheet print-menu-sheet">
      <header>
        <h1>Weekly menu</h1>
        <span>
          For {plan.people} {plan.people === 1 ? 'person' : 'people'}
        </span>
      </header>
      <table className="menu-grid">
        <thead>
          <tr>
            <th className="corner" />
            {days.map((d) => (
              <th key={d.i}>
                {DAY_NAMES[d.i]}
                {d.profiles.length > 0 && <small>{d.profiles.map(profileLabel).join(', ')}</small>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {meals.map((m) => (
            <tr key={m}>
              <th scope="row">{cap(m)}</th>
              {days.map((d) => {
                const r = getRecipe(d.meals[m]?.recipeId)
                return (
                  <td key={d.i}>
                    {r ? (
                      <>
                        {r.name}
                        <small>{round(r.nutrition.perServing.kcal)} kcal</small>
                      </>
                    ) : d.meals[m] ? (
                      '—'
                    ) : (
                      ''
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
          <tr className="totals">
            <th scope="row">Total</th>
            {days.map((d) => (
              <td key={d.i}>
                ≈ {round(meals.reduce((s, m) => s + (getRecipe(d.meals[m]?.recipeId)?.nutrition.perServing.kcal ?? 0), 0))} kcal
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </section>
  )
}

/** Shrinks each card's text until it fits its half page (down to a readable minimum). */
function useFitCards(ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    for (const card of ref.current?.querySelectorAll<HTMLElement>('.print-recipe') ?? []) {
      for (let pt = 10.5; pt >= 6.5; pt -= 0.25) {
        card.style.setProperty('--card-font', `${pt}pt`)
        if (card.scrollHeight <= card.clientHeight + 1) break
      }
    }
  })
}

/** The week's recipes as half-page cards, two per sheet, with amounts scaled for the household. */
export function PrintRecipes({ plan }: { plan: WeekPlan }) {
  const ref = useRef<HTMLElement>(null)
  useFitCards(ref)
  return (
    <section className="print-sheet print-recipes-sheet" ref={ref}>
      {plannedRecipes(plan, getRecipe).map(({ recipe: r, batches, servedAt }) => (
        <article key={r.id} className="print-recipe">
          <h1>{r.name}</h1>
          <p className="meta">
            {servedAt.map((s) => `${DAY_NAMES[s.day]} ${s.meal}`).join(' · ')}
          </p>
          <p className="meta">
            {r.prepMinutes + r.cookMinutes} min ({r.prepMinutes} prep, {r.cookMinutes} cook) · {round(r.nutrition.perServing.kcal)} kcal per
            serving · makes {round(r.servings * batches, 1)} servings
            {batches !== 1 && ` (${formatBatches(batches)})`}
          </p>
          <div className="card-body">
          <div>
          <h2>Ingredients</h2>
          <ul>
            {r.ingredients.map((i, idx) => {
              const amt = batches === 1 && i.displayQuantity ? `${i.displayQuantity} ${i.unit === 'each' ? '' : i.unit}` : formatAmount(i.quantity * batches, i.unit)
              return (
                <li key={idx}>
                  <b>{amt}</b> {i.name}
                  {i.note && `, ${i.note}`}
                  {i.optional && ' (optional)'}
                </li>
              )
            })}
          </ul>
          </div>
          <div>
          <h2>Steps</h2>
          <ol>
            {r.steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
          {batches !== 1 && <p className="fine">Amounts are scaled to {formatBatches(batches)}; the steps are written for one batch.</p>}
          </div>
          </div>
        </article>
      ))}
    </section>
  )
}
