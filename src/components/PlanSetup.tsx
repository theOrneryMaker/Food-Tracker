import { Icon } from './Icon'
import { useState } from 'react'
import type { DaySettings, PlanSettings, PlannableMeal } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS, PREP_KEYS, prepName } from '../types'
import { PROFILES, RECIPES, profileLabel } from '../lib/recipes'
import {
  DEFAULT_PREP_PEOPLE,
  applyToEveryDay,
  candidatesFor,
  dinnerDays,
  everyDayTemplate,
  prepCandidates,
  prepDays,
  toggleDinnerDay,
  togglePrepDay,
} from '../lib/planner'
import { ChipGroup, toggle } from './Chips'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const MEAL_OPTIONS = PLANNABLE_MEALS.map((m) => ({ id: m, label: cap(m) }))
const PROFILE_OPTIONS = PROFILES.map((p) => ({ id: p.id, label: p.label }))
const DAY_OPTIONS = DAY_NAMES.map((d, i) => ({ id: String(i), label: d.slice(0, 3) }))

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

function summary(d: DaySettings, people: number): string {
  if (!d.enabled) return 'Not planning'
  const meals = MEAL_OPTIONS.filter((m) => d.meals.includes(m.id) || (m.id === 'lunch' && d.prep)).map((m) => {
    if (m.id === 'lunch' && d.prep) return `Lunch (🥡 ${prepName(d.prep)})`
    const n = d.servings?.[m.id]
    return n && n !== people ? `${m.label} for ${n}` : m.label
  })
  const profiles = d.profiles.length ? ` · ${d.profiles.map(profileLabel).join(', ')}` : ''
  return (meals.length ? meals.join(', ') : 'No meals') + profiles
}

/** Warn when a day's profile mix leaves a meal with too few recipes to choose from. */
function thinMeals(d: DaySettings): string[] {
  if (!d.enabled) return []
  return d.meals
    .filter((m) => !(m === 'lunch' && d.prep))
    .map((m) => [m, candidatesFor(RECIPES, m, d.profiles).length] as const)
    .filter(([, n]) => n < 2)
    .map(([m, n]) => `${m}: ${n === 0 ? 'no recipes match' : 'only 1 recipe matches'}`)
}

function DayEditor({ day, people, onChange }: { day: DaySettings; people: number; onChange: (d: DaySettings) => void }) {
  const warnings = thinMeals(day)
  const servingMeals = PLANNABLE_MEALS.filter((m) => day.meals.includes(m) && !(m === 'lunch' && day.prep))
  return (
    <div className="day-editor">
      <span className="field-label">Meals</span>
      <ChipGroup
        label="Meals"
        options={MEAL_OPTIONS}
        selected={day.prep ? [...new Set([...day.meals, 'lunch' as const])] : day.meals}
        onToggle={(id) => {
          const meals = toggle(day.meals, id as PlannableMeal)
          // turning lunch off on a prep day takes the day off the prep
          if (id === 'lunch' && day.prep) onChange({ ...day, meals: meals.filter((m) => m !== 'lunch'), prep: null })
          else onChange({ ...day, meals })
        }}
      />
      {day.prep && <p className="muted small">Lunch is 🥡 {prepName(day.prep)}. Change it under Lunch prep.</p>}
      {servingMeals.length > 0 && (
        <>
          <span className="field-label">Servings</span>
          <div className="servings-grid">
            {servingMeals.map((m) => (
              <div key={m} className="row-between">
                <span>{cap(m)}</span>
                <Stepper
                  label={`${m} servings`}
                  value={day.servings?.[m] ?? people}
                  onChange={(n) => onChange({ ...day, servings: { ...day.servings, [m]: n } })}
                />
              </div>
            ))}
          </div>
        </>
      )}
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

/** Which days get a dinner, chosen apart from the prepped lunches. */
function DinnerDays({ settings, onChange }: { settings: PlanSettings; onChange: (s: PlanSettings) => void }) {
  return (
    <div className="card">
      <h2 className="with-icon">
        <Icon name="plan" />
        Dinner days
      </h2>
      <p className="muted small">Pick the days you want a dinner. This doesn’t change prepped lunches.</p>
      <ChipGroup label="Dinner days" options={DAY_OPTIONS} selected={dinnerDays(settings.days).map(String)} onToggle={(id) => onChange(toggleDinnerDay(settings, Number(id)))} />
    </div>
  )
}

/** Bulk lunches: who eats them and which days each prep covers. */
function PrepEditor({ settings, onChange }: { settings: PlanSettings; onChange: (s: PlanSettings) => void }) {
  const people = settings.prepPeople ?? DEFAULT_PREP_PEOPLE
  const anyPrep = PREP_KEYS.some((k) => prepDays(settings.days, k).length > 0)
  return (
    <div className="card prep-setup">
      <h2 className="with-icon">
        <Icon name="takeout" />
        Lunch prep
      </h2>
      <p className="muted small">Cook lunch once and pack it for several days. Pick the days each prep covers. This doesn’t change dinners.</p>
      <div className="row-between">
        <label>People eating prepped lunch</label>
        <Stepper label="People eating prepped lunch" value={people} onChange={(n) => onChange({ ...settings, prepPeople: n })} />
      </div>
      {PREP_KEYS.map((key) => {
        const days = prepDays(settings.days, key)
        const profiles = [...new Set(days.flatMap((i) => settings.days[i].profiles))]
        const n = days.length ? prepCandidates(RECIPES, profiles).length : null
        return (
          <div key={key}>
            <span className="field-label">
              {prepName(key)} days{days.length > 0 && ` · ${people * days.length} servings`}
            </span>
            <ChipGroup label={`${prepName(key)} days`} options={DAY_OPTIONS} selected={days.map(String)} onToggle={(id) => onChange(togglePrepDay(settings, Number(id), key))} />
            {n === 0 && <p className="warn">No lunch recipes match the food profiles on these days.</p>}
          </div>
        )
      })}
      {!anyPrep && <p className="muted small">No prep this week. Lunches are planned day by day.</p>}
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
  const template = everyDayTemplate(settings)
  const anything = settings.days.some((d) => d.enabled && (d.meals.length > 0 || d.prep))

  return (
    <section className="setup">
      <div className="card row-between">
        <label>
          Servings per meal
          <small className="muted block">Change any meal on a day below</small>
        </label>
        <Stepper
          label="Servings per meal"
          value={settings.people}
          onChange={(n) => onChange({ ...settings, people: n })}
        />
      </div>

      <div className="card">
        <button type="button" className="day-head" aria-expanded={open === 'all'} onClick={() => setOpen(open === 'all' ? null : 'all')}>
          <strong>Every day</strong>
          <span className="muted">Set all planned days at once</span>
        </button>
        {open === 'all' && (
          <DayEditor
            day={template}
            people={settings.people}
            onChange={(d) => onChange(applyToEveryDay(settings, template, d))}
          />
        )}
      </div>

      {settings.days.map((day, i) => (
        <div key={DAY_NAMES[i]} className={day.enabled ? 'card' : 'card off'}>
          <div className="row-between">
            <button type="button" className="day-head" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <strong>{DAY_NAMES[i]}</strong>
              <span className="muted">{summary(day, settings.people)}</span>
            </button>
            <label className="switch">
              <input type="checkbox" checked={day.enabled} onChange={(e) => setDay(i, { ...day, enabled: e.target.checked, meals: day.meals.length || day.prep ? day.meals : ['dinner'] })} />
              <span className="sr-only">Plan {DAY_NAMES[i]}</span>
            </label>
          </div>
          {open === i && day.enabled && <DayEditor day={day} people={settings.people} onChange={(d) => setDay(i, d)} />}
          {open !== i && thinMeals(day).length > 0 && <p className="warn">{thinMeals(day).join('; ')}</p>}
        </div>
      ))}

      <DinnerDays settings={settings} onChange={onChange} />

      <PrepEditor settings={settings} onChange={onChange} />

      <button type="button" className="primary big sticky-go" disabled={!anything} onClick={onGenerate}>
        <Icon name="shuffle" />
        Generate week
      </button>
    </section>
  )
}
