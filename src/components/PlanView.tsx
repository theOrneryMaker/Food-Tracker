import { useState } from 'react'
import type { PlanSettings, PlannableMeal, WeekPlan } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS } from '../types'
import { RECIPES, getRecipe, profileLabel } from '../lib/recipes'
import { batchesFor, generatePlan, rerollSlot, setSlot } from '../lib/planner'
import { formatBatches, round } from '../lib/format'
import { PlanSetup } from './PlanSetup'
import { Sheet } from './Sheet'
import { RecipePicker } from './RecipePicker'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function PlanView({
  settings,
  setSettings,
  plan,
  setPlan,
  openRecipe,
}: {
  settings: PlanSettings
  setSettings: (s: PlanSettings) => void
  plan: WeekPlan | null
  setPlan: (p: WeekPlan | null) => void
  openRecipe: (id: string) => void
}) {
  const [editing, setEditing] = useState(plan === null)
  const [picking, setPicking] = useState<{ day: number; meal: PlannableMeal } | null>(null)

  const generate = () => {
    setPlan(generatePlan(RECIPES, settings))
    setEditing(false)
    window.scrollTo({ top: 0 })
  }

  if (editing || !plan) {
    return (
      <>
        <div className="view-head">
          <h1>Plan your week</h1>
          {plan && (
            <button type="button" className="link" onClick={() => setEditing(false)}>
              Back to plan
            </button>
          )}
        </div>
        <p className="muted intro">Choose the days and meals to plan and a food profile for each day, then generate.</p>
        <PlanSetup settings={settings} onChange={setSettings} onGenerate={generate} />
      </>
    )
  }

  return (
    <>
      <div className="view-head">
        <h1>This week</h1>
        <button type="button" className="link" onClick={() => setEditing(true)}>
          Change setup
        </button>
      </div>
      <p className="muted intro">
        Amounts for {plan.people} {plan.people === 1 ? 'person' : 'people'}. Tap 🔄 to swap a meal, or the name to see the recipe.
      </p>
      {plan.days.map((day, di) => {
        if (!day.enabled) return null
        const meals = PLANNABLE_MEALS.filter((m) => day.meals[m])
        if (!meals.length) return null
        const dayKcal = meals.reduce((sum, m) => sum + (getRecipe(day.meals[m]?.recipeId)?.nutrition.perServing.kcal ?? 0), 0)
        return (
          <section key={di} className="card day">
            <header className="row-between">
              <h2>{DAY_NAMES[di]}</h2>
              <span className="muted">≈ {round(dayKcal)} kcal/person</span>
            </header>
            {day.profiles.length > 0 && (
              <div className="tags">
                {day.profiles.map((p) => (
                  <span key={p} className="tag">
                    {profileLabel(p)}
                  </span>
                ))}
              </div>
            )}
            <ul className="slots">
              {meals.map((m) => {
                const recipe = getRecipe(day.meals[m]?.recipeId)
                const batch = recipe ? formatBatches(batchesFor(recipe, plan.people)) : ''
                return (
                  <li key={m} className="slot">
                    <span className="meal-label">{cap(m)}</span>
                    {recipe ? (
                      <button type="button" className="slot-recipe" onClick={() => openRecipe(recipe.id)}>
                        <strong>{recipe.name}</strong>
                        <span className="muted">
                          {round(recipe.nutrition.perServing.kcal)} kcal · {recipe.prepMinutes + recipe.cookMinutes} min
                          {batch && ` · ${batch}`}
                        </span>
                      </button>
                    ) : (
                      <span className="slot-recipe warn">No recipe matches this day's profile.</span>
                    )}
                    <span className="slot-actions">
                      <button type="button" className="icon-btn" aria-label={`Swap ${m} on ${DAY_NAMES[di]}`} onClick={() => setPlan(rerollSlot(RECIPES, plan, di, m))}>
                        🔄
                      </button>
                      <button type="button" className="icon-btn" aria-label={`Choose ${m} on ${DAY_NAMES[di]}`} onClick={() => setPicking({ day: di, meal: m })}>
                        ☰
                      </button>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
      <button type="button" className="primary big" onClick={generate}>
        🎲 Generate a new week
      </button>
      {picking && (
        <Sheet title={`Choose ${picking.meal} for ${DAY_NAMES[picking.day]}`} onClose={() => setPicking(null)}>
          <RecipePicker
            meal={picking.meal}
            profiles={plan.days[picking.day].profiles}
            onPick={(id) => {
              setPlan(setSlot(plan, picking.day, picking.meal, id))
              setPicking(null)
            }}
          />
        </Sheet>
      )}
    </>
  )
}
