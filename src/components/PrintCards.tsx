import { useState } from 'react'
import type { WeekPlan } from '../types'
import { DAY_NAMES, mealTypeOf, prepName } from '../types'
import { getRecipe } from '../lib/recipes'
import { plannedRecipes } from '../lib/planner'
import { cardKey } from './PrintSheets'
import { DishThumb } from './DishPhoto'
import { Icon } from './Icon'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/**
 * Pick which of the week's recipe cards to print. Recipes printed before start
 * unchecked, since the family keeps the cards they've already made.
 */
export function PrintCards({ plan, printed, onForget, onPrint }: { plan: WeekPlan; printed: string[]; /** Stop counting these recipes as printed. */ onForget: (ids: string[]) => void; onPrint: (keys: string[]) => void }) {
  const cooks = plannedRecipes(plan, getRecipe)
  const [chosen, setChosen] = useState<string[]>(() => cooks.filter((c) => !printed.includes(c.recipe.id)).map(cardKey))
  const flip = (k: string) => setChosen((all) => (all.includes(k) ? all.filter((x) => x !== k) : [...all, k]))
  const before = cooks.filter((c) => printed.includes(c.recipe.id))
  return (
    <div className="print-cards">
      <p className="muted">Cards print two to a page. Recipes you’ve printed before start unchecked.</p>
      {before.length > 0 && (
        <button
          type="button"
          className="link"
          onClick={() => {
            onForget(before.map((c) => c.recipe.id))
            setChosen((all) => [...new Set([...all, ...before.map(cardKey)])])
          }}
        >
          Didn’t print them? Clear the printed marks
        </button>
      )}
      <div className="row-between">
        <span className="muted">
          {chosen.length} of {cooks.length} chosen
        </span>
        <span className="all-none">
          <button type="button" className="link" onClick={() => setChosen(cooks.map(cardKey))}>
            All
          </button>
          <button type="button" className="link" onClick={() => setChosen([])}>
            None
          </button>
        </span>
      </div>
      <ul className="pick-list">
        {cooks.map((c) => {
          const k = cardKey(c)
          return (
            <li key={k}>
              <label>
                <input type="checkbox" checked={chosen.includes(k)} onChange={() => flip(k)} />
                <DishThumb recipe={c.recipe} />
                <span className="recipe-text">
                  <strong>
                    {c.prep && `${prepName(c.prep)}: `}
                    {c.recipe.name}
                  </strong>
                  <span className="muted">
                    {c.servedAt.map((s) => `${DAY_NAMES[s.day].slice(0, 3)} ${cap(mealTypeOf(s.meal))}`).join(' · ')}
                    {printed.includes(c.recipe.id) && <span className="printed-tag"> · Printed before</span>}
                  </span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      <button type="button" className="primary big" disabled={chosen.length === 0} onClick={() => onPrint(cooks.map(cardKey).filter((k) => chosen.includes(k)))}>
        <Icon name="print" />
        Print {chosen.length} {chosen.length === 1 ? 'card' : 'cards'}
      </button>
    </div>
  )
}
