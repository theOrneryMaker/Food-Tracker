import { useState } from 'react'
import type { PrepKey, UsualServings, WeekMeal, WeekPlan } from '../types'
import { DAY_NAMES, PREP_KEYS, mealName, mealTypeOf, prepName, prepOf } from '../types'
import { PROFILES, RECIPES, getRecipe } from '../lib/recipes'
import { batchesFor, candidatesFor, clearPrep, emptySpots, fillSpots, placeText, plannedAmount, prepAdvice, prepDays, prepServings, slotServings, setServings, togglePrepDay, type Spot } from '../lib/planner'
import { dayRange, formatBatches, storageText, whole } from '../lib/format'
import { addDays, likelyWeek, mondayOf, weekRange, weekTitle } from '../lib/week'
import type { PlannedFor } from './RecipeDetail'
import { useFavorites } from '../lib/favorites'
import { BottomSheet } from './BottomSheet'
import { ChipGroup, toggle } from './Chips'
import { Icon, type IconName } from './Icon'
import { Stepper } from './Stepper'
import { TypeOwn } from './TypeOwn'

export const SHORT_DAYS = DAY_NAMES.map((d) => d.slice(0, 3))
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** "Mon–Wed. Cook once, 6 servings." */
export function prepNote(plan: WeekPlan, key: PrepKey): string {
  const days = prepDays(plan.days, key)
  if (!days.length) return 'Not on any day yet'
  const recipe = getRecipe(plan.prep?.[key]?.recipeId)
  const servings = prepServings(plan, key)
  const batch = recipe ? formatBatches(batchesFor(recipe, servings)) : ''
  return `${dayRange(days)}. Cook once, ${plural(servings, 'serving')}${batch && ` (${batch})`}.`
}

/** Line icons for how well a prep keeps. */
export const KEEP_ICON: Record<'ok' | 'freeze' | 'bad', IconName> = { ok: 'check', freeze: 'snow', bad: 'alert' }

/** Whether a prep keeps until its last day; nothing while it has no days. */
export function KeepsLine({ plan, prep, brief }: { plan: WeekPlan; prep: PrepKey; brief?: boolean }) {
  const recipe = getRecipe(plan.prep?.[prep]?.recipeId)
  const days = prepDays(plan.days, prep)
  if (!recipe || !days.length) return null
  const advice = prepAdvice(recipe, days)
  if (brief && advice.status === 'ok') return null
  const text =
    advice.status === 'ok'
      ? `Keeps in the fridge through ${DAY_NAMES[days[days.length - 1]]}.`
      : advice.status === 'freeze'
        ? `Freeze the ${dayRange(advice.freeze)} portions${brief ? '.' : ' and move each one to the fridge the night before.'}`
        : `Only keeps ${plural(recipe.storage.fridgeDays, 'day')} and doesn’t freeze well.${brief ? '' : ' Change it, or split the days between two preps.'}`
  return (
    <span className={`keeps-line block ${advice.status}`}>
      <span className="with-icon">
        <Icon name={KEEP_ICON[advice.status]} size={17} />
        <span>{text}</span>
      </span>
      {!brief && (
        <span className="muted block">
          {storageText(recipe)}. Counted from cooking the day before {DAY_NAMES[days[0]]}.{recipe.storage.tip && ` ${recipe.storage.tip}`}
        </span>
      )}
    </span>
  )
}

function DayChips({ label, on, here, onToggle }: { label: string; on: number[]; here?: number; onToggle: (di: number) => void }) {
  return (
    <div className="day-chips" role="group" aria-label={label}>
      {SHORT_DAYS.map((d, i) => (
        <button key={d} type="button" className={(on.includes(i) ? 'on' : '') + (here === i ? ' here' : '')} aria-pressed={on.includes(i)} aria-label={`${label}: ${DAY_NAMES[i]}`} onClick={() => onToggle(i)}>
          {d}
        </button>
      ))}
    </div>
  )
}

/** Both lunch preps, with the days each covers. Opened from a day, that day is outlined. */
export function PrepsSheet({ plan, usual, day, onChange, onChoose, onClose }: { plan: WeekPlan; usual: UsualServings; day?: number; onChange: (p: WeekPlan) => void; onChoose: (key: PrepKey) => void; onClose: () => void }) {
  const any = PREP_KEYS.some((k) => plan.prep?.[k])
  const needsLunch = day !== undefined && !(['lunch', 'prepA', 'prepB'] as const).some((m) => plan.days[day].enabled && plan.days[day].meals[m])
  return (
    <BottomSheet title={day === undefined ? 'Lunch preps' : `Lunch on ${DAY_NAMES[day]}`} onClose={onClose}>
      {needsLunch && (
        <TypeOwn
          label="Type your own"
          action="Add"
          onSave={(text) => {
            onChange(placeText(plan, day, 'lunch', text))
            onClose()
          }}
        />
      )}
      {day !== undefined && any && <p className="flush">Tap {SHORT_DAYS[day]} on the lunch you want.</p>}
      {PREP_KEYS.map((key) => {
        const batch = plan.prep?.[key]
        const recipe = getRecipe(batch?.recipeId)
        const days = prepDays(plan.days, key)
        return (
          <section key={key} className="prep-box">
            <h3>{prepName(key)}</h3>
            {batch ? (
              <>
                <div className="row-between">
                  <strong>{recipe?.name ?? 'Recipe not found'}</strong>
                  <button type="button" className="pill" aria-label={`Change ${prepName(key)}`} onClick={() => onChoose(key)}>
                    Change
                  </button>
                </div>
                <DayChips label={prepName(key)} on={days} here={day} onToggle={(di) => onChange(togglePrepDay(plan, key, di, usual.lunch))} />
                <span className="muted">{days.length ? prepNote(plan, key) : 'Tap the days it covers.'}</span>
                <KeepsLine plan={plan} prep={key} />
                {!days.length && (
                  <button type="button" className="link" onClick={() => onChange(clearPrep(plan, key))}>
                    Remove this prep
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="muted">Pick a recipe, then tap the days it covers.</span>
                <button type="button" className="pill" aria-label={`Pick a lunch for ${prepName(key)}`} onClick={() => onChoose(key)}>
                  Pick a lunch
                </button>
              </>
            )}
          </section>
        )
      })}
      <button type="button" className="primary big" onClick={onClose}>
        Done
      </button>
    </BottomSheet>
  )
}

/** One planned meal: its recipe, servings, and swapping, choosing or removing it. */
export function MealSheet({
  plan,
  day,
  meal,
  onChange,
  openRecipe,
  onSwap,
  onChoose,
  onPreps,
  onRemove,
  onClose,
}: {
  plan: WeekPlan
  day: number
  meal: WeekMeal
  onChange: (p: WeekPlan) => void
  openRecipe: (id: string, planned: PlannedFor) => void
  onSwap: () => void
  onChoose: () => void
  onPreps: () => void
  onRemove: () => void
  onClose: () => void
}) {
  const slot = plan.days[day].meals[meal]
  if (!slot) return null
  const title = `${DAY_NAMES[day]} ${mealTypeOf(meal)}`
  if (slot.text && (meal === 'breakfast' || meal === 'lunch' || meal === 'dinner'))
    return (
      <BottomSheet title={title} onClose={onClose}>
        <TypeOwn
          label="Your own words"
          start={slot.text}
          action="Save"
          onSave={(text) => {
            onChange(placeText(plan, day, meal, text))
            onClose()
          }}
        />
        {meal !== 'lunch' && (
          <button type="button" className="pill" onClick={onChoose}>
            Choose a recipe instead
          </button>
        )}
        <button type="button" className="pill remove" onClick={onRemove}>
          Remove from {DAY_NAMES[day]}
        </button>
      </BottomSheet>
    )
  const recipe = getRecipe(slot.recipeId)
  const prep = prepOf(meal)
  const servings = slotServings(plan, slot)
  const batch = recipe && !prep ? formatBatches(batchesFor(recipe, servings)) : ''
  return (
    <BottomSheet title={title} onClose={onClose}>
      <div>
        <strong className="sheet-recipe">{recipe?.name ?? 'Recipe not found'}</strong>
        {recipe && (
          <span className="muted block">
            {whole(recipe.nutrition.perServing.kcal)} kcal per serving · {recipe.prepMinutes + recipe.cookMinutes} min
          </span>
        )}
        {prep && <span className="muted block">{prepName(prep)}: {prepNote(plan, prep)}</span>}
      </div>
      {recipe && (
        <button type="button" className="primary big" onClick={() => openRecipe(recipe.id, { ...plannedAmount(plan, day, meal, recipe), label: prep ? `lunch ${prepName(prep).toLowerCase()}` : title })}>
          <Icon name="recipes" />
          See the recipe
        </button>
      )}
      <div className="row-between">
        <span>
          Servings{prep && ` on ${DAY_NAMES[day]}`}
          {batch && <span className="muted block">Makes {batch}</span>}
        </span>
        <Stepper label={`${mealName(meal)} servings on ${DAY_NAMES[day]}`} value={servings} onChange={(n) => onChange(setServings(plan, day, meal, n))} />
      </div>
      {prep ? (
        <button type="button" className="pill" onClick={onPreps}>
          See the whole lunch prep
        </button>
      ) : (
        <div className="two-up">
          <button type="button" className="pill" onClick={onSwap}>
            Swap for me
          </button>
          <button type="button" className="pill" onClick={onChoose}>
            Choose another
          </button>
        </div>
      )}
      <button type="button" className="pill remove" onClick={onRemove}>
        {prep ? `Take ${DAY_NAMES[day]} off this prep` : `Remove from ${DAY_NAMES[day]}`}
      </button>
    </BottomSheet>
  )
}

const FILL_MEALS = ['breakfast', 'dinner'] as const

/** Random picks for the empty spots of the chosen meals and days. */
export function FillSheet({ plan, usual, onFill, onClose }: { plan: WeekPlan; usual: UsualServings; onFill: (p: WeekPlan, count: number) => void; onClose: () => void }) {
  const fav = useFavorites()
  const [meals, setMeals] = useState<Spot['meal'][]>(['dinner'])
  const [days, setDays] = useState(ALL_DAYS)
  const [kinds, setKinds] = useState<string[]>([])
  const spots = emptySpots(plan, meals, ALL_DAYS.filter((d) => days.includes(d)))
  const none = [...new Set(spots.map((s) => s.meal))].filter((m) => !candidatesFor(RECIPES, m, kinds).some((r) => !fav.disliked.includes(r.id)))
  const count = spots.filter((s) => !none.includes(s.meal)).length
  return (
    <BottomSheet title="Fill my week" onClose={onClose}>
      <span className="kinds-label">Which meals?</span>
      <ChipGroup label="Which meals?" options={FILL_MEALS.map((m) => ({ id: m, label: mealName(m) }))} selected={meals} onToggle={(id) => setMeals(toggle(meals, id as Spot['meal']))} />
      <span className="kinds-label">Which days?</span>
      <DayChips label="Fill" on={days} onToggle={(d) => setDays(toggle(days, d))} />
      <span className="kinds-label">What kind of food?</span>
      <div className="chips" role="group" aria-label="What kind of food?">
        <button type="button" className={kinds.length ? 'chip' : 'chip on'} aria-pressed={!kinds.length} onClick={() => setKinds([])}>
          Anything
        </button>
        {PROFILES.map((p) => (
          <button key={p.id} type="button" className={kinds.includes(p.id) ? 'chip on' : 'chip'} aria-pressed={kinds.includes(p.id)} onClick={() => setKinds(toggle(kinds, p.id))}>
            {p.label}
          </button>
        ))}
      </div>
      {none.length > 0 && <p className="warn">No {none.join(' or ')} recipes match{kinds.length > 1 ? ' all of those' : ''}.</p>}
      <button type="button" className="primary big" disabled={!count} onClick={() => onFill(fillSpots(RECIPES, plan, spots, kinds, usual, Math.random, fav.prefs), count)}>
        <Icon name="shuffle" />
        {count ? `Fill ${plural(count, 'empty spot')}` : 'Nothing to fill'}
      </button>
      <p className="muted flush">Only empty spots get filled. Meals you already have stay put. Lunch preps are picked on their own card.</p>
    </BottomSheet>
  )
}

/** Which Monday the plan starts on. */
function WeekChoice({ week, onPick, back }: { week: string | null; onPick: (monday: string) => void; back?: boolean }) {
  const current = mondayOf(new Date())
  return (
    <div className="week-choice" role="group" aria-label="Which week?">
      {(back ? [-7, 0, 7] : [0, 7]).map((n) => {
        const monday = addDays(current, n)
        return (
          <button key={n} type="button" className={week === monday ? 'choice on' : 'choice'} aria-pressed={week === monday} onClick={() => onPick(monday)}>
            <strong>{weekTitle(monday)}</strong>
            <span>{weekRange(monday)}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Says which week the plan is for; the meals stay as they are. */
export function WeekSheet({ week, onPick, onClose }: { week: string; onPick: (monday: string) => void; onClose: () => void }) {
  return (
    <BottomSheet title="Which week is this?" onClose={onClose}>
      <WeekChoice week={week} onPick={onPick} back />
      <p className="muted flush">This only changes the dates. Your meals stay as they are. To plan fresh meals, use Start a new week.</p>
    </BottomSheet>
  )
}

export function NewWeekSheet({ plan, onSame, onEmpty, onClose }: { plan: WeekPlan; onSame: (weekOf: string) => void; onEmpty: (weekOf: string) => void; onClose: () => void }) {
  const [week, setWeek] = useState(() => likelyWeek())
  const typed = plan.days.some((d) => d.enabled && Object.values(d.meals).some((m) => m?.text))
  return (
    <BottomSheet title="Start a new week" onClose={onClose}>
      <p className="flush">This replaces the week you have now. How should the new one start?</p>
      <WeekChoice week={week} onPick={setWeek} />
      <button type="button" className="choice" onClick={() => onSame(week)}>
        <strong>Same spots, new recipes</strong>
        <span className="muted">The same days, meals and servings, with new recipes picked for you.{typed && ' Meals you typed yourself start empty.'}</span>
      </button>
      <button type="button" className="choice" onClick={() => onEmpty(week)}>
        <strong>An empty week</strong>
        <span className="muted">Add meals yourself, or tap Fill my week.</span>
      </button>
    </BottomSheet>
  )
}

export function UsualSheet({ usual, onChange, onClose }: { usual: UsualServings; onChange: (u: UsualServings) => void; onClose: () => void }) {
  return (
    <BottomSheet title="Usual servings" onClose={onClose}>
      {(['breakfast', 'lunch', 'dinner'] as const).map((m) => {
        const label = m === 'lunch' ? 'Prepped lunch, each day' : mealName(m)
        return (
          <div key={m} className="row-between">
            <span>{label}</span>
            <Stepper label={`Usual servings: ${label}`} value={usual[m]} onChange={(n) => onChange({ ...usual, [m]: n })} />
          </div>
        )
      })}
      <p className="muted flush">New meals start with these numbers. Tap any meal to change just that one.</p>
      <button type="button" className="primary big" onClick={onClose}>
        Done
      </button>
    </BottomSheet>
  )
}

