import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { PlanSettings, PlannableMeal, PrepKey, WeekPlan } from '../types'
import { DAY_NAMES, PLANNABLE_MEALS, PREP_KEYS, prepName } from '../types'
import { RECIPES, getRecipe, profileLabel } from '../lib/recipes'
import {
  batchesFor,
  generatePlan,
  prepAdvice,
  prepDays,
  prepServings,
  moveDay,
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
import { PRINT_PALETTES, type PrintMode, type PrintPalette } from './PrintSheets'
import { RecipeMark, useFavorites } from '../lib/favorites'

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function PlanView({
  settings,
  setSettings,
  plan,
  setPlan,
  openRecipe,
  print,
  printPalette,
  setPrintPalette,
}: {
  settings: PlanSettings
  setSettings: (s: PlanSettings) => void
  plan: WeekPlan | null
  setPlan: (p: WeekPlan | null) => void
  openRecipe: (id: string) => void
  print: (mode: PrintMode) => void
  printPalette: PrintPalette
  setPrintPalette: (p: PrintPalette) => void
}) {
  const [editing, setEditing] = useState(plan === null)
  const fav = useFavorites()
  const [shopping, setShopping] = useState(false)
  const closeShopping = useCallback(() => setShopping(false), [])
  const [picking, setPicking] = useState<{ day: number; meal: PlannableMeal } | { prep: PrepKey } | null>(null)

  const generate = () => {
    setPlan(generatePlan(RECIPES, settings, Math.random, plan, fav.prefs))
    setEditing(false)
    window.scrollTo({ top: 0 })
  }

  const locked = !!plan?.locked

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
      if (plan && drag?.from === di && drag.over !== null) setPlan(moveDay(plan, di, drag.over))
      setDrag(null)
    },
    onPointerCancel: () => setDrag(null),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const to = e.key === 'ArrowUp' ? di - 1 : e.key === 'ArrowDown' ? di + 1 : -1
      if (plan && to >= 0 && to < 7) {
        e.preventDefault()
        setPlan(moveDay(plan, di, to))
      }
    },
  })
  const handle = (di: number) =>
    !locked && (
      <button type="button" className="drag-handle" aria-label={`Move ${DAY_NAMES[di]}: drag onto another day, or use the arrow keys`} {...dragHandlers(di)}>
        ⠿
      </button>
    )
  const dragStyle = (di: number) => (drag?.from === di ? { transform: `translateY(${drag.dy}px)` } : undefined)
  const dragClass = (di: number) => (drag?.from === di ? ' dragging' : drag?.over === di ? ' drop-target' : '')
  const lockedMeals = plan
    ? plan.days.reduce((n, d) => n + (d.enabled ? Object.values(d.meals).filter((m) => m?.locked && !m.prep).length : 0), 0) +
      PREP_KEYS.filter((k) => plan.prep?.[k]?.locked && prepDays(plan.days, k).length).length
    : 0

  if ((editing && !locked) || !plan) {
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
      </div>
      <div className="plan-actions">
        {!locked && (
          <button type="button" onClick={() => setEditing(true)}>
            ⚙️ Change setup
          </button>
        )}
        <button
          type="button"
          className={locked ? 'end on' : 'end'}
          onClick={() => setPlan({ ...plan, locked: !locked })}
        >
          {locked ? '🔓 Unlock week' : '🔒 Lock week'}
        </button>
      </div>
      {locked ? (
        <p className="lock-bar on">🔒 Week locked. Meals can’t be swapped or regenerated.</p>
      ) : (
        <>
          <button type="button" className="primary big generate-top" onClick={generate}>
            🎲 Generate a new week{lockedMeals > 0 && ` (keeps ${lockedMeals} locked)`}
          </button>
          <p className="lock-bar">Tap 🔄 to swap a meal or 🔓 to keep it when you regenerate. Drag ⠿ to trade two days.</p>
        </>
      )}
      {PREP_KEYS.map((key) => {
        const days = prepDays(plan.days, key)
        const batch = plan.prep?.[key]
        if (!days.length || !batch) return null
        const recipe = getRecipe(batch.recipeId)
        const servings = prepServings(plan, key)
        const advice = recipe ? prepAdvice(recipe, days) : null
        const people = slotServings(plan, plan.days[days[0]].meals.lunch!)
        return (
          <section key={key} className={batch.locked ? 'card prep-card locked' : 'card prep-card'}>
            <header className="row-between">
              <h2>🥡 {prepName(key)}</h2>
              <span className="muted">
                {dayRange(days)} lunch · {people} {people === 1 ? 'person' : 'people'}
              </span>
            </header>
            <div className="slot">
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
                    {batch.locked ? '🔒' : '🔓'}
                  </button>
                  {!batch.locked && (
                    <>
                      <button type="button" className="icon-btn" aria-label={`Swap ${prepName(key)}`} onClick={() => setPlan(rerollPrep(RECIPES, plan, key, Math.random, fav.prefs))}>
                        🔄
                      </button>
                      <button type="button" className="icon-btn" aria-label={`Choose ${prepName(key)}`} onClick={() => setPicking({ prep: key })}>
                        ☰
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
        const meals = day.enabled ? PLANNABLE_MEALS.filter((m) => day.meals[m]) : []
        if (!meals.length)
          return (
            <section key={di} data-day={di} className={'card day empty-day' + dragClass(di)} style={dragStyle(di)}>
              <header className="row-between">
                <span className="day-title">
                  {handle(di)}
                  <h2>{DAY_NAMES[di]}</h2>
                </span>
                <span className="muted">Not planned</span>
              </header>
            </section>
          )
        const dayKcal = meals.reduce((sum, m) => sum + (getRecipe(day.meals[m]?.recipeId)?.nutrition.perServing.kcal ?? 0), 0)
        return (
          <section key={di} data-day={di} className={'card day' + dragClass(di)} style={dragStyle(di)}>
            <header className="row-between">
              <span className="day-title">
                {handle(di)}
                <h2>{DAY_NAMES[di]}</h2>
              </span>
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
                const slot = day.meals[m]!
                const recipe = getRecipe(slot.recipeId)
                const servings = slotServings(plan, slot)
                const batch = recipe && !slot.prep ? formatBatches(batchesFor(recipe, servings)) : ''
                const lockedSlot = slot.prep ? !!plan.prep?.[slot.prep]?.locked : slot.locked
                return (
                  <li key={m} className={lockedSlot ? 'slot locked' : 'slot'}>
                    <span className="meal-label">
                      {cap(m)}
                      {slot.prep && <small>🥡 {prepName(slot.prep)}</small>}
                    </span>
                    {recipe ? (
                      <button type="button" className="slot-recipe" onClick={() => openRecipe(recipe.id)}>
                        <strong>
                          <RecipeMark id={recipe.id} />
                          {recipe.name}
                        </strong>
                        <span className="muted">
                          {slot.prep
                            ? `${round(recipe.nutrition.perServing.kcal)} kcal · from ${prepName(slot.prep)}`
                            : `${round(recipe.nutrition.perServing.kcal)} kcal · ${recipe.prepMinutes + recipe.cookMinutes} min · for ${servings}${batch && ` (${batch})`}`}
                        </span>
                      </button>
                    ) : (
                      <span className="slot-recipe warn">No recipe matches this day's profile.</span>
                    )}
                    {!locked && !slot.prep && (
                      <span className="slot-actions">
                        <button
                          type="button"
                          className={slot.locked ? 'icon-btn on' : 'icon-btn'}
                          aria-pressed={!!slot.locked}
                          aria-label={`${slot.locked ? 'Unlock' : 'Lock'} ${m} on ${DAY_NAMES[di]}`}
                          onClick={() => setPlan(toggleSlotLock(plan, di, m))}
                        >
                          {slot.locked ? '🔒' : '🔓'}
                        </button>
                        {!slot.locked && (
                          <>
                            <button type="button" className="icon-btn" aria-label={`Swap ${m} on ${DAY_NAMES[di]}`} onClick={() => setPlan(rerollSlot(RECIPES, plan, di, m, Math.random, fav.prefs))}>
                              🔄
                            </button>
                            <button type="button" className="icon-btn" aria-label={`Choose ${m} on ${DAY_NAMES[di]}`} onClick={() => setPicking({ day: di, meal: m })}>
                              ☰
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
      <button type="button" className="primary big grocery-btn" onClick={() => setShopping(true)}>
        🛒 Grocery list
      </button>
      <section className="card print-card">
        <h2>Print</h2>
        <div className="toolbar">
          <button type="button" onClick={() => print('menu')}>
            🖨️ Week &amp; shopping list
          </button>
          <button type="button" onClick={() => print('recipes')}>
            🖨️ Recipe cards
          </button>
        </div>
        <div className="print-colors" role="group" aria-label="Colors for the printed week">
          <span>Colors</span>
          {PRINT_PALETTES.map((p) => (
            <button key={p.id} type="button" className={printPalette === p.id ? 'on' : ''} aria-pressed={printPalette === p.id} onClick={() => setPrintPalette(p.id)}>
              <span className={`swatch palette-${p.id}`} aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </div>
      </section>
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
