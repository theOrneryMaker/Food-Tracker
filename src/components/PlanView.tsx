import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { PlanSettings, PrepKey, WeekMeal, WeekPlan } from '../types'
import { DAY_NAMES, PREP_KEYS, WEEK_MEALS, mealName, mealTypeOf, prepName, prepOf, prepSlot } from '../types'
import { RECIPES, getRecipe, profileLabel } from '../lib/recipes'
import {
  applySetupChange,
  batchesFor,
  generatePlan,
  prepAdvice,
  prepDays,
  prepServings,
  moveDay,
  moveSetupDay,
  rerollPrep,
  rerollSlot,
  setPrep,
  setSlot,
  slotServings,
  togglePrepLock,
  toggleSlotLock,
} from '../lib/planner'
import { dayRange, formatBatches, round, storageText } from '../lib/format'
import { PlanSetup } from './PlanSetup'
import { GroceryView } from './GroceryView'
import { Sheet } from './Sheet'
import { RecipePicker } from './RecipePicker'
import type { PrintInk, PrintMode } from './PrintSheets'
import { PrintCards } from './PrintCards'
import { Band } from './Band'
import { Icon } from './Icon'
import { DishIcon, toneFor } from './DishIcon'
import { RecipeMark, useFavorites } from '../lib/favorites'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function PlanView({
  settings,
  setSettings,
  plan,
  setPlan,
  openRecipe,
  print,
  ink,
  setInk,
  printed,
}: {
  settings: PlanSettings
  setSettings: (s: PlanSettings) => void
  plan: WeekPlan | null
  setPlan: (p: WeekPlan | null) => void
  openRecipe: (id: string) => void
  print: (mode: PrintMode, cards?: string[]) => void
  ink: PrintInk
  setInk: (ink: PrintInk) => void
  /** Recipe ids whose cards were printed before. */
  printed: string[]
}) {
  const [editing, setEditing] = useState(plan === null)
  const fav = useFavorites()
  const [shopping, setShopping] = useState(false)
  const [choosingCards, setChoosingCards] = useState(false)
  const closeCards = useCallback(() => setChoosingCards(false), [])
  const closeShopping = useCallback(() => setShopping(false), [])
  const [picking, setPicking] = useState<{ day: number; meal: WeekMeal } | { prep: PrepKey } | null>(null)

  // The week as it was when "Change setup" was tapped, so undoing a checkbox brings its recipe back.
  const [earlier, setEarlier] = useState<WeekPlan | null>(null)
  const changeSetup = (next: PlanSettings) => {
    if (plan) setPlan(applySetupChange(RECIPES, plan, settings, next, Math.random, fav.prefs, earlier))
    setSettings(next)
  }
  const move = (from: number, to: number) => {
    if (!plan) return
    setPlan(moveDay(plan, from, to))
    setSettings(moveSetupDay(settings, from, to))
  }

  const generate = () => {
    setPlan(generatePlan(RECIPES, settings, Math.random, plan, fav.prefs))
    setEditing(false)
    window.scrollTo({ top: 0 })
  }

  const locked = !!plan?.locked
  const todayIndex = (new Date().getDay() + 6) % 7

  // Dragging a day by its handle: the card follows the finger; dropping it on another day trades the two.
  const [drag, setDrag] = useState<{ from: number; dy: number; over: number | null } | null>(null)
  const start = useRef({ y: 0, scroll: 0 })
  const dayAt = (y: number, from: number) => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-day]')) {
      const r = el.getBoundingClientRect()
      const di = Number(el.dataset.day)
      if (di !== from && y >= r.top && y <= r.bottom) return di
    }
    return null
  }
  const dragHandlers = (di: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      start.current = { y: e.clientY, scroll: window.scrollY }
      setDrag({ from: di, dy: 0, over: null })
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (drag?.from !== di) return
      if (e.clientY < 90) window.scrollBy(0, -12)
      else if (e.clientY > window.innerHeight - 110) window.scrollBy(0, 12)
      setDrag({ from: di, dy: e.clientY - start.current.y + window.scrollY - start.current.scroll, over: dayAt(e.clientY, di) })
    },
    onPointerUp: () => {
      if (drag?.from === di && drag.over !== null) move(di, drag.over)
      setDrag(null)
    },
    onPointerCancel: () => setDrag(null),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const to = e.key === 'ArrowUp' ? di - 1 : e.key === 'ArrowDown' ? di + 1 : -1
      if (plan && to >= 0 && to < 7) {
        e.preventDefault()
        move(di, to)
      }
    },
  })
  const handle = (di: number) =>
    !locked && (
      <button type="button" className="drag-handle" aria-label={`Move ${DAY_NAMES[di]}: drag onto another day, or use the arrow keys`} {...dragHandlers(di)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
      </button>
    )
  const dragStyle = (di: number) => (drag?.from === di ? { transform: `translateY(${drag.dy}px)` } : undefined)
  const dragClass = (di: number) => (drag?.from === di ? ' dragging' : drag?.over === di ? ' drop-target' : '')
  const lockedMeals = plan
    ? plan.days.reduce((n, d) => n + (d.enabled ? WEEK_MEALS.filter((m) => d.meals[m]?.locked && !prepOf(m)).length : 0), 0) +
      PREP_KEYS.filter((k) => plan.prep?.[k]?.locked && prepDays(plan.days, k).length).length
    : 0

  if ((editing && !locked) || !plan) {
    return (
      <>
        <Band>
          <div className="band-head">
            <div>
              <h1>Plan your week</h1>
              <p>{plan ? 'Changes go into your week right away. Other meals stay put.' : 'Check what you want each day.'}</p>
            </div>
          </div>
        </Band>
        <PlanSetup settings={settings} onChange={changeSetup} onGenerate={generate} onDone={plan ? () => { setEditing(false); window.scrollTo({ top: 0 }) } : undefined} />
      </>
    )
  }

  return (
    <>
      <Band>
        <div className="band-head">
          <div>
            <h1>This week</h1>
          </div>
          {!locked && (
            <button type="button" className="band-pill" onClick={() => { setEarlier(plan); setEditing(true); window.scrollTo({ top: 0 }) }}>
              <Icon name="settings" size={18} />
              Change setup
            </button>
          )}
        </div>
        <div className="day-strip" role="navigation" aria-label="Jump to a day">
          {plan.days.map((day, di) => {
            const meals = day.enabled ? WEEK_MEALS.filter((m) => day.meals[m]) : []
            return (
              <button
                key={di}
                type="button"
                className={(meals.length ? '' : 'off ') + (di === todayIndex ? 'today' : '')}
                aria-label={`${DAY_NAMES[di]}: ${meals.length ? meals.map(mealName).join(', ') : 'not planned'}`}
                onClick={() => document.getElementById(`day-${di}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <b>{DAY_NAMES[di].slice(0, 3)}</b>
                <span className="dots">
                  {meals.map((m) => (
                    <i key={m} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </Band>
      <div className="plan-actions">
        {!locked && (
          <button type="button" className="primary generate-top" onClick={generate}>
            <Icon name="shuffle" />
            New week{lockedMeals > 0 && ` (keeps ${lockedMeals} locked)`}
          </button>
        )}
        <button
          type="button"
          className={locked ? 'end on' : 'end'}
          aria-pressed={locked}
          onClick={() => setPlan({ ...plan, locked: !locked })}
        >
          <Icon name={locked ? 'lock' : 'unlock'} />
          {locked ? 'Unlock week' : 'Lock week'}
        </button>
      </div>
      {locked ? (
        <p className="lock-bar on">
          <Icon name="lock" /> Week locked. Meals can’t be swapped or regenerated.
        </p>
      ) : (
        <p className="lock-bar">Swap a meal with its arrows, or lock it to keep it when you make a new week. Drag a day by its dots to trade two days.</p>
      )}
      {PREP_KEYS.map((key) => {
        const days = prepDays(plan.days, key)
        const batch = plan.prep?.[key]
        if (!days.length || !batch) return null
        const recipe = getRecipe(batch.recipeId)
        const servings = prepServings(plan, key)
        const advice = recipe ? prepAdvice(recipe, days) : null
        const perDay = [...new Set(days.map((i) => slotServings(plan, plan.days[i].meals[prepSlot(key)]!)))]
        return (
          <section key={key} className={batch.locked ? 'card prep-card locked' : 'card prep-card'}>
            <header className="row-between">
              <h2 className="with-icon">
                <Icon name="takeout" />
                {prepName(key)}
              </h2>
              <span className="muted">
                {dayRange(days)} lunch{perDay.length === 1 && ` · ${perDay[0]} ${perDay[0] === 1 ? 'person' : 'people'}`}
              </span>
            </header>
            <div className="slot">
              {recipe && <DishIcon recipe={recipe} tone="lunch" />}
              {recipe ? (
                <button type="button" className="slot-recipe" onClick={() => openRecipe(recipe.id)}>
                  <strong>
                    <RecipeMark id={recipe.id} />
                    {recipe.name}
                  </strong>
                  <span className="muted">
                    Make {servings} servings{batchesFor(recipe, servings) !== 1 && ` (${formatBatches(batchesFor(recipe, servings))})`} · pack {servings}{' '}
                    containers · {round(recipe.nutrition.perServing.kcal)} kcal each
                  </span>
                </button>
              ) : (
                <span className="slot-recipe warn">No lunch recipe matches these days' profiles.</span>
              )}
              {!locked && (
                <span className="slot-actions">
                  <button
                    type="button"
                    className={batch.locked ? 'icon-btn on' : 'icon-btn'}
                    aria-pressed={!!batch.locked}
                    aria-label={`${batch.locked ? 'Unlock' : 'Lock'} ${prepName(key)}`}
                    onClick={() => setPlan(togglePrepLock(plan, key))}
                  >
                    <Icon name={batch.locked ? 'lock' : 'unlock'} />
                  </button>
                  {!batch.locked && (
                    <>
                      <button type="button" className="icon-btn" aria-label={`Swap ${prepName(key)}`} onClick={() => setPlan(rerollPrep(RECIPES, plan, key, Math.random, fav.prefs))}>
                        <Icon name="swap" />
                      </button>
                      <button type="button" className="icon-btn" aria-label={`Choose ${prepName(key)}`} onClick={() => setPicking({ prep: key })}>
                        <Icon name="list" />
                      </button>
                    </>
                  )}
                </span>
              )}
            </div>
            {recipe && advice && (
              <p className={`keeps-line ${advice.status}`}>
                {advice.status === 'ok' && `✅ Keeps in the fridge through ${DAY_NAMES[days[days.length - 1]]}.`}
                {advice.status === 'freeze' &&
                  `🧊 Fridge the ${dayRange(advice.fridge)} portions and freeze ${dayRange(advice.freeze)}. Move each frozen one to the fridge the night before.`}
                {advice.status === 'bad' &&
                  `⚠️ Only keeps ${recipe.storage.fridgeDays} ${recipe.storage.fridgeDays === 1 ? 'day' : 'days'} and doesn’t freeze well. Swap it, or split the days into two preps.`}
                <span className="muted block">
                  {storageText(recipe)}. Cooked the day before {DAY_NAMES[days[0]]}.{recipe.storage.tip && ` ${recipe.storage.tip}`}
                </span>
              </p>
            )}
          </section>
        )
      })}
      {plan.days.map((day, di) => {
        const meals = day.enabled ? WEEK_MEALS.filter((m) => day.meals[m]) : []
        if (!meals.length)
          return (
            <section key={di} id={`day-${di}`} data-day={di} className={'card day empty-day' + dragClass(di)} style={dragStyle(di)}>
              <header className="row-between">
                <span className="day-title">
                  {handle(di)}
                  <h2>{DAY_NAMES[di]}</h2>
                </span>
                <span className="muted">Not planned</span>
              </header>
            </section>
          )
        const kcal = (m: WeekMeal) => getRecipe(day.meals[m]?.recipeId)?.nutrition.perServing.kcal ?? 0
        // With both preps on one day each person eats one of them, so count their average.
        const bothPreps = meals.includes('prepA') && meals.includes('prepB')
        const dayKcal = meals.reduce((sum, m) => sum + (bothPreps && prepOf(m) ? kcal(m) / 2 : kcal(m)), 0)
        return (
          <section key={di} id={`day-${di}`} data-day={di} className={'card day' + dragClass(di)} style={dragStyle(di)}>
            <header className="row-between">
              <span className="day-title">
                {handle(di)}
                <h2>{DAY_NAMES[di]}</h2>
              </span>
              <span className="kcal-pill">≈ {round(dayKcal)} kcal each</span>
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
                const slot = day.meals[m]!
                const recipe = getRecipe(slot.recipeId)
                const servings = slotServings(plan, slot)
                const prep = prepOf(m)
                const type = mealTypeOf(m)
                const batch = recipe && !prep ? formatBatches(batchesFor(recipe, servings)) : ''
                const lockedSlot = prep ? !!plan.prep?.[prep]?.locked : slot.locked
                return (
                  <li key={m} className={lockedSlot ? 'slot locked' : 'slot'}>
                    {recipe ? <DishIcon recipe={recipe} tone={toneFor(type)} /> : <span className="dish tone-neutral" aria-hidden="true" />}
                    {recipe ? (
                      <button type="button" className="slot-recipe" onClick={() => openRecipe(recipe.id)}>
                        <span className={`meal-label tone-${toneFor(type)}`}>
                          {cap(type)}
                          {prep && <small>{prepName(prep)}</small>}
                          {lockedSlot && <Icon name="lock" size={13} label="Locked" />}
                        </span>
                        <strong>
                          <RecipeMark id={recipe.id} />
                          {recipe.name}
                        </strong>
                        <span className="muted">
                          {prep
                            ? `${round(recipe.nutrition.perServing.kcal)} kcal · ${servings} from ${prepName(prep)}`
                            : `${round(recipe.nutrition.perServing.kcal)} kcal · ${recipe.prepMinutes + recipe.cookMinutes} min · for ${servings}${batch && ` (${batch})`}`}
                        </span>
                      </button>
                    ) : (
                      <span className="slot-recipe warn">
                        <span className={`meal-label tone-${toneFor(type)}`}>{mealName(m)}</span>
                        No recipe matches this day's profile.
                      </span>
                    )}
                    {!locked && !prep && (
                      <span className="slot-actions">
                        <button
                          type="button"
                          className={slot.locked ? 'icon-btn on' : 'icon-btn'}
                          aria-pressed={!!slot.locked}
                          aria-label={`${slot.locked ? 'Unlock' : 'Lock'} ${m} on ${DAY_NAMES[di]}`}
                          onClick={() => setPlan(toggleSlotLock(plan, di, m))}
                        >
                          <Icon name={slot.locked ? 'lock' : 'unlock'} />
                        </button>
                        {!slot.locked && (
                          <>
                            <button type="button" className="icon-btn" aria-label={`Swap ${m} on ${DAY_NAMES[di]}`} onClick={() => setPlan(rerollSlot(RECIPES, plan, di, m, Math.random, fav.prefs))}>
                              <Icon name="swap" />
                            </button>
                            <button type="button" className="icon-btn" aria-label={`Choose ${m} on ${DAY_NAMES[di]}`} onClick={() => setPicking({ day: di, meal: m })}>
                              <Icon name="list" />
                            </button>
                          </>
                        )}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
      <button type="button" className="grocery-card" onClick={() => setShopping(true)}>
        <Icon name="basket" size={34} />
        <span>
          <strong>Grocery list</strong>
          <span>Check off what you have, add extras</span>
        </span>
        <Icon name="back" className="chev" />
      </button>
      <section className="card print-card">
        <h2>Print</h2>
        <div className="ink-switch" role="radiogroup" aria-label="Print in">
          {(['color', 'bw'] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={ink === k} className={ink === k ? 'on' : ''} onClick={() => setInk(k)}>
              <span className={`ink-dot ${k}`} aria-hidden="true" />
              {k === 'color' ? 'Color' : 'Black & white'}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <button type="button" onClick={() => print('menu')}>
            <Icon name="print" />
            Week &amp; shopping list
          </button>
          <button type="button" onClick={() => setChoosingCards(true)}>
            <Icon name="print" />
            Recipe cards…
          </button>
        </div>
      </section>
      {choosingCards && (
        <Sheet title="Print recipe cards" onClose={closeCards}>
          <PrintCards
            plan={plan}
            printed={printed}
            onPrint={(keys) => {
              setChoosingCards(false)
              print('recipes', keys)
            }}
          />
        </Sheet>
      )}
      {shopping && (
        <Sheet title="Grocery list" onClose={closeShopping}>
          <GroceryView plan={plan} />
        </Sheet>
      )}
      {picking && 'prep' in picking && (
        <Sheet title={`Choose ${prepName(picking.prep)} lunch`} onClose={() => setPicking(null)}>
          <RecipePicker
            meal="lunch"
            prepDays={prepDays(plan.days, picking.prep)}
            profiles={[...new Set(prepDays(plan.days, picking.prep).flatMap((i) => plan.days[i].profiles))]}
            onPick={(id) => {
              setPlan(setPrep(plan, picking.prep, id))
              setPicking(null)
            }}
          />
        </Sheet>
      )}
      {picking && 'day' in picking && (
        <Sheet title={`Choose ${picking.meal} for ${DAY_NAMES[picking.day]}`} onClose={() => setPicking(null)}>
          <RecipePicker
            meal={mealTypeOf(picking.meal)}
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
