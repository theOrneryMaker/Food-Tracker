import { useState } from 'react'
import type { PlanSettings, PlannableMeal, Recipe, WeekPlan } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS, prepName } from '../types'
import { getRecipe } from '../lib/recipes'
import { placeRecipe, prepDays } from '../lib/planner'
import { dayRange } from '../lib/format'
import { Icon } from './Icon'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface PlanAccess {
  plan: WeekPlan | null
  setPlan: (p: WeekPlan) => void
  settings: PlanSettings
  setSettings: (s: PlanSettings) => void
  /** Go to the Plan tab. */
  showPlan: () => void
}

/** From a recipe: pick a day and meal, put the recipe there and lock it. */
export function AddToPlan({ recipe, access }: { recipe: Recipe; access: PlanAccess }) {
  const { plan, setPlan, settings, setSettings, showPlan } = access
  const [open, setOpen] = useState(false)
  const [day, setDay] = useState<number | null>(null)
  const [meal, setMeal] = useState<PlannableMeal>(() => PLANNABLE_MEALS.find((m) => recipe.mealTypes.includes(m)) ?? 'dinner')
  const [done, setDone] = useState<string | null>(null)

  if (done)
    return (
      <div className="add-to-plan card">
        <p className="flush">
          <Icon name="check" /> Added to {done} and locked.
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
  const current = getRecipe(slot?.recipeId)
  const prepKey = slot?.prep
  const add = () => {
    if (day === null) return
    const next = placeRecipe(plan, settings, day, meal, recipe.id)
    setPlan(next.plan)
    if (next.settings !== settings) setSettings(next.settings)
    setDone(prepKey ? `${prepName(prepKey)} (${dayRange(prepDays(plan!.days, prepKey))} lunch)` : `${DAY_NAMES[day]} ${meal}`)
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
      <div className="chips" role="group" aria-label="Day">
        {SHORT.map((d, i) => (
          <button key={d} type="button" className={day === i ? 'chip on' : 'chip'} aria-pressed={day === i} aria-label={DAY_NAMES[i]} onClick={() => setDay(i)}>
            {d}
          </button>
        ))}
      </div>
      <span className="field-label">Meal</span>
      <div className="chips" role="group" aria-label="Meal">
        {PLANNABLE_MEALS.map((m) => (
          <button key={m} type="button" className={meal === m ? 'chip on' : 'chip'} aria-pressed={meal === m} onClick={() => setMeal(m)}>
            {cap(m)}
          </button>
        ))}
      </div>
      {day !== null && (
        <p className="hint">
          {prepKey
            ? `${DAY_NAMES[day]} lunch comes from ${prepName(prepKey)}, so this becomes the ${dayRange(prepDays(plan!.days, prepKey))} prepped lunch${current ? ` instead of ${current.name}` : ''}.`
            : current
              ? `Replaces ${current.name}${slot?.locked ? ' (locked)' : ''}.`
              : `Nothing planned for ${DAY_NAMES[day]} ${meal} yet.`}
          {!recipe.mealTypes.includes(meal) && ` This recipe is usually a ${recipe.mealTypes.join(' or ')}.`}
          {plan?.locked && ' Your week is locked; this still changes it.'}
        </p>
      )}
      <button type="button" className="primary big" disabled={day === null} onClick={add}>
        {day === null ? (
          'Pick a day'
        ) : (
          <>
            <Icon name="lock" /> Add to {DAY_NAMES[day]} {meal} and lock
          </>
        )}
      </button>
    </div>
  )
}
