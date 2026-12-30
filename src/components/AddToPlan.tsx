import { useState } from 'react'
import type { PlannableMeal, Recipe, UsualServings, WeekPlan } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS, mealName, mealTypeOf, prepOf } from '../types'
import { getRecipe } from '../lib/recipes'
import { emptyPlan, placeMeal, prepDays, usualFor } from '../lib/planner'
import { dayRange } from '../lib/format'
import { Icon } from './Icon'

const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface PlanAccess {
  plan: WeekPlan | null
  /** With `undoText`, the change can be undone. */
  setPlan: (p: WeekPlan, undoText?: string, alsoUndo?: () => void) => void
  usual: UsualServings
  /** Go to the Plan tab. */
  showPlan: () => void
}

/** From a recipe: pick a day and meal, put the recipe there. */
export function AddToPlan({ recipe, access }: { recipe: Recipe; access: PlanAccess }) {
  const { plan, setPlan, usual, showPlan } = access
  const [open, setOpen] = useState(false)
  const [day, setDay] = useState<number | null>(null)
  const [meal, setMeal] = useState<PlannableMeal>(() => PLANNABLE_MEALS.find((m) => recipe.mealTypes.includes(mealTypeOf(m))) ?? 'dinner')
  const [done, setDone] = useState<string | null>(null)

  if (done)
    return (
      <div className="add-to-plan card">
        <p className="flush">
          <Icon name="check" /> Added to {done}.
        </p>
        <div className="toolbar">
          <button type="button" onClick={showPlan}>
            <Icon name="plan" /> See the plan
          </button>
          <button type="button" className="ghost" onClick={() => { setDone(null); setDay(null) }}>
            Add to another day
          </button>
        </div>
      </div>
    )

  if (!open)
    return (
      <button type="button" className="add-to-plan-btn" onClick={() => setOpen(true)}>
        <Icon name="plan" /> Add to a day
      </button>
    )

  const planDay = day !== null && plan ? plan.days[day] : null
  const slot = planDay?.enabled ? planDay.meals[meal] : undefined
  const prepKey = prepOf(meal)
  const batch = prepKey && plan?.prep?.[prepKey]
  const current = getRecipe(prepKey ? batch?.recipeId : slot?.recipeId)
  // A prep is one recipe, so it changes on all the days the prep covers.
  const covered = prepKey && day !== null ? [...new Set([...prepDays(plan?.days ?? [], prepKey), day])].sort((a, b) => a - b) : []
  const label = mealName(meal).toLowerCase()
  const add = () => {
    if (day === null) return
    const replaced = slot?.text ?? (current && current.id !== recipe.id ? current.name : undefined)
    setPlan(placeMeal(plan ?? emptyPlan(usual), day, meal, recipe.id, usualFor(usual, meal)), replaced ? `Replaced ${replaced}` : `Added to ${DAY_NAMES[day]}`, () => setDone(null))
    setDone(prepKey ? `${label} (${dayRange(covered)})` : `${DAY_NAMES[day]} ${label}`)
    setOpen(false)
  }

  return (
    <div className="add-to-plan card">
      <div className="row-between">
        <h3 className="flush">
          <Icon name="plan" /> Add to a day
        </h3>
        <button type="button" className="link" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
      <span className="field-label">Day</span>
      <div className="day-chips" role="group" aria-label="Day">
        {SHORT.map((d, i) => (
          <button key={d} type="button" className={day === i ? 'on' : ''} aria-pressed={day === i} aria-label={DAY_NAMES[i]} onClick={() => setDay(i)}>
            {d}
          </button>
        ))}
      </div>
      <span className="field-label">Meal</span>
      <div className="chips" role="group" aria-label="Meal">
        {PLANNABLE_MEALS.map((m) => (
          <button key={m} type="button" className={meal === m ? 'chip on' : 'chip'} aria-pressed={meal === m} onClick={() => setMeal(m)}>
            {mealName(m)}
          </button>
        ))}
      </div>
      {day !== null && (
        <p className="hint">
          {prepKey
            ? `This becomes the lunch for ${dayRange(covered)}${current && current.id !== recipe.id ? ` instead of ${current.name}` : ''}.`
            : current || slot?.text
              ? `Replaces ${slot?.text ?? current?.name}.`
              : `Nothing planned for ${DAY_NAMES[day]} ${label} yet.`}
          {!recipe.mealTypes.includes(mealTypeOf(meal)) && ` This recipe is usually a ${recipe.mealTypes.join(' or ')}.`}
        </p>
      )}
      <button type="button" className="primary big" disabled={day === null} onClick={add}>
        {day === null ? (
          'Pick a day'
        ) : (
          <>
            Add to {DAY_NAMES[day]} {label}
          </>
        )}
      </button>
    </div>
  )
}
