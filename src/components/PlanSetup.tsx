import { useState } from 'react'
import type { DaySettings, PlanSettings, PlannableMeal } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS } from '../types'
import { PROFILES, RECIPES, profileLabel } from '../lib/recipes'
import { candidatesFor } from '../lib/planner'
import { ChipGroup, toggle } from './Chips'

const MEAL_OPTIONS = PLANNABLE_MEALS.map((m) => ({ id: m, label: m[0].toUpperCase() + m.slice(1) }))
const PROFILE_OPTIONS = PROFILES.map((p) => ({ id: p.id, label: p.label }))

function summary(d: DaySettings): string {
  if (!d.enabled) return 'Not planning'
  const meals = d.meals.length ? MEAL_OPTIONS.filter((m) => d.meals.includes(m.id)).map((m) => m.label).join(', ') : 'No meals'
  const profiles = d.profiles.length ? ` · ${d.profiles.map(profileLabel).join(', ')}` : ''
  return meals + profiles
}

/** Warn when a day's profile mix leaves a meal with too few recipes to choose from. */
function thinMeals(d: DaySettings): string[] {
  if (!d.enabled) return []
  return d.meals
    .map((m) => [m, candidatesFor(RECIPES, m, d.profiles).length] as const)
    .filter(([, n]) => n < 2)
    .map(([m, n]) => `${m}: ${n === 0 ? 'no recipes match' : 'only 1 recipe matches'}`)
}

function DayEditor({ day, onChange }: { day: DaySettings; onChange: (d: DaySettings) => void }) {
  const warnings = thinMeals(day)
  return (
    <div className="day-editor">
      <span className="field-label">Meals</span>
      <ChipGroup
        label="Meals"
        options={MEAL_OPTIONS}
        selected={day.meals}
        onToggle={(id) => onChange({ ...day, meals: toggle(day.meals, id as PlannableMeal) })}
      />
      <span className="field-label">Food profile</span>
      <ChipGroup
        label="Food profile"
        options={PROFILE_OPTIONS}
        selected={day.profiles}
        onToggle={(id) => onChange({ ...day, profiles: toggle(day.profiles, id) })}
      />
      {warnings.map((w) => (
        <p key={w} className="warn">
          {w}
        </p>
      ))}
    </div>
  )
}

export function PlanSetup({
  settings,
  onChange,
  onGenerate,
}: {
  settings: PlanSettings
  onChange: (s: PlanSettings) => void
  onGenerate: () => void
}) {
  const [open, setOpen] = useState<number | 'all' | null>(null)
  const setDay = (i: number, d: DaySettings) =>
    onChange({ ...settings, days: settings.days.map((x, j) => (j === i ? d : x)) })
  // "Every day" edits start from Monday's choices and copy to all planned days.
  const template = settings.days.find((d) => d.enabled) ?? settings.days[0]
  const anything = settings.days.some((d) => d.enabled && d.meals.length > 0)

  return (
    <section className="setup">
      <div className="card row-between">
        <label htmlFor="people">People eating</label>
        <div className="stepper">
          <button type="button" aria-label="Fewer people" onClick={() => onChange({ ...settings, people: Math.max(1, settings.people - 1) })}>
            −
          </button>
          <output id="people">{settings.people}</output>
          <button type="button" aria-label="More people" onClick={() => onChange({ ...settings, people: Math.min(20, settings.people + 1) })}>
            +
          </button>
        </div>
      </div>

      <div className="card">
        <button type="button" className="day-head" aria-expanded={open === 'all'} onClick={() => setOpen(open === 'all' ? null : 'all')}>
          <strong>Every day</strong>
          <span className="muted">Set all planned days at once</span>
        </button>
        {open === 'all' && (
          <DayEditor
            day={template}
            onChange={(d) =>
              onChange({ ...settings, days: settings.days.map((x) => (x.enabled ? { ...x, meals: d.meals, profiles: d.profiles } : x)) })
            }
          />
        )}
      </div>

      {settings.days.map((day, i) => (
        <div key={DAY_NAMES[i]} className={day.enabled ? 'card' : 'card off'}>
          <div className="row-between">
            <button type="button" className="day-head" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <strong>{DAY_NAMES[i]}</strong>
              <span className="muted">{summary(day)}</span>
            </button>
            <label className="switch">
              <input type="checkbox" checked={day.enabled} onChange={(e) => setDay(i, { ...day, enabled: e.target.checked })} />
              <span className="sr-only">Plan {DAY_NAMES[i]}</span>
            </label>
          </div>
          {open === i && day.enabled && <DayEditor day={day} onChange={(d) => setDay(i, d)} />}
          {open !== i && thinMeals(day).length > 0 && <p className="warn">{thinMeals(day).join('; ')}</p>}
        </div>
      ))}

      <button type="button" className="primary big" disabled={!anything} onClick={onGenerate}>
        🎲 Generate week
      </button>
    </section>
  )
}
