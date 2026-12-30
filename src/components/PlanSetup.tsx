import { useState } from 'react'
import type { PlanSettings, PlannableMeal } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS, mealName, mealTypeOf, prepOf } from '../types'
import { PROFILES, RECIPES, profileLabel } from '../lib/recipes'
import {
  candidatesFor,
  prepCandidates,
  prepDays,
  prepProfiles,
  servingsFor,
  setDayServings,
  toggleMeal,
  toggleMealAllWeek,
} from '../lib/planner'
import { ChipGroup, toggle } from './Chips'
import { Icon } from './Icon'

const PROFILE_OPTIONS = PROFILES.map((p) => ({ id: p.id, label: p.label }))

export function Stepper({ value, onChange, label, min = 1, max = 20 }: { value: number; onChange: (n: number) => void; label: string; min?: number; max?: number }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Fewer: ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <output aria-label={label}>{value}</output>
      <button type="button" aria-label={`More: ${label}`} onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  )
}

/** Warn when a day's food profile leaves a meal with too few recipes to choose from. */
function thinMeals(settings: PlanSettings, di: number): string[] {
  const day = settings.days[di]
  if (!day.profiles.length) return []
  return day.meals
    .map((m) => {
      const key = prepOf(m)
      const fits = key ? prepCandidates(RECIPES, prepProfiles(settings.days, prepDays(settings.days, key))) : candidatesFor(RECIPES, mealTypeOf(m), day.profiles)
      return [mealName(m), fits.length] as const
    })
    .filter(([, n]) => n < 2)
    .map(([m, n]) => `${m}: ${n === 0 ? 'no recipes match' : 'only 1 recipe matches'}`)
}

/** What a day's name opens: servings and food profile for that day alone. */
function DayPanel({ settings, di, onChange }: { settings: PlanSettings; di: number; onChange: (s: PlanSettings) => void }) {
  const day = settings.days[di]
  const setProfiles = (profiles: string[], everyDay = false) =>
    onChange({ ...settings, days: settings.days.map((d, i) => (i === di || everyDay ? { ...d, profiles: [...profiles] } : d)) })
  return (
    <div className="day-panel" id={`setup-day-${di}`}>
      <strong>Just for {DAY_NAMES[di]}</strong>
      {day.meals.length === 0 && <p className="muted flush">Check a meal to set its servings.</p>}
      {day.meals.map((m) => (
        <div key={m} className="row-between">
          <span>{mealName(m)}</span>
          <Stepper label={`${mealName(m)} servings on ${DAY_NAMES[di]}`} value={servingsFor(settings, di, m)} onChange={(n) => onChange(setDayServings(settings, di, m, n))} />
        </div>
      ))}
      <span className="field-label">Food profile</span>
      <ChipGroup label={`Food profile for ${DAY_NAMES[di]}`} options={PROFILE_OPTIONS} selected={day.profiles} onToggle={(id) => setProfiles(toggle(day.profiles, id))} />
      <button type="button" className="link" onClick={() => setProfiles(day.profiles, true)}>
        Use this food profile every day
      </button>
    </div>
  )
}

function mealNote(settings: PlanSettings, meal: PlannableMeal): string {
  const days = settings.days.flatMap((d, i) => (d.meals.includes(meal) ? [i] : []))
  if (!days.length) return 'None this week'
  const total = days.reduce((n, di) => n + servingsFor(settings, di, meal), 0)
  const span = `${days.length} ${days.length === 1 ? 'day' : 'days'}`
  const made = `${total} ${total === 1 ? 'serving' : 'servings'}`
  return prepOf(meal) ? `${made}, cooked once` : `${made} over ${span}`
}

/** The week as checkboxes: a row per day, a column per meal. */
export function PlanSetup({
  settings,
  onChange,
  onGenerate,
  onDone,
}: {
  settings: PlanSettings
  onChange: (s: PlanSettings) => void
  onGenerate: () => void
  /** There's already a week, and changes go straight into it: back to it instead of generating. */
  onDone?: () => void
}) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section className="setup">
      <div className="week-grid">
        <div className="week-row week-heads">
          <span />
          {PLANNABLE_MEALS.map((m) => (
            <button key={m} type="button" aria-label={`Check or clear ${mealName(m)} on every day`} onClick={() => onChange(toggleMealAllWeek(settings, m))}>
              {mealName(m).replace('prep ', 'prep\u00a0')}
            </button>
          ))}
        </div>
        {settings.days.map((day, di) => {
          const warnings = thinMeals(settings, di)
          return (
            <div key={di} className="week-day">
              <div className="week-row">
                <button type="button" className="day-name" aria-expanded={open === di} aria-label={`${DAY_NAMES[di]}: servings and food profile`} onClick={() => setOpen(open === di ? null : di)}>
                  {DAY_NAMES[di].slice(0, 3)}
                </button>
                {PLANNABLE_MEALS.map((m) => {
                  const on = day.meals.includes(m)
                  const n = servingsFor(settings, di, m)
                  const special = on && n !== settings.servings[m]
                  return (
                    <button
                      key={m}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      aria-label={`${DAY_NAMES[di]} ${mealName(m)}${special ? `, ${n} servings` : ''}`}
                      className={on ? 'week-box on' : 'week-box'}
                      onClick={() => onChange(toggleMeal(settings, di, m))}
                    >
                      {on && <Icon name="tick" />}
                      {special && <span className="week-badge">{n}</span>}
                    </button>
                  )
                })}
              </div>
              {open !== di && day.profiles.length > 0 && <p className="muted week-note">{day.profiles.map(profileLabel).join(', ')}</p>}
              {open === di && <DayPanel settings={settings} di={di} onChange={onChange} />}
              {warnings.length > 0 && <p className="warn week-note">{warnings.join('; ')}</p>}
            </div>
          )
        })}
      </div>

      <div className="card setup-servings">
        <h2>Servings</h2>
        {PLANNABLE_MEALS.map((m) => (
          <div key={m} className="row-between">
            <span>
              <strong className="block">{mealName(m)}</strong>
              <span className="muted">{mealNote(settings, m)}</span>
            </span>
            <Stepper label={`${mealName(m)} servings`} value={settings.servings[m]} onChange={(n) => onChange({ ...settings, servings: { ...settings.servings, [m]: n } })} />
          </div>
        ))}
        <p className="muted flush">Different on one day? Tap that day’s name. A yellow number marks the change.</p>
      </div>

      {onDone ? (
        <button type="button" className="primary big sticky-go" onClick={onDone}>
          Done
        </button>
      ) : (
        <button type="button" className="primary big sticky-go" disabled={!settings.days.some((d) => d.meals.length)} onClick={onGenerate}>
          <Icon name="shuffle" />
          Generate week
        </button>
      )}
    </section>
  )
}
