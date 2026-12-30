import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import type { PlannedMeal, PrepBatch, PrepKey, UsualServings, WeekMeal, WeekPlan } from '../types'
import { DAY_NAMES, PREP_KEYS, WEEK_MEALS, mealName, mealTypeOf, prepName, prepOf } from '../types'
import { RECIPES, getRecipe } from '../lib/recipes'
import { emptyPlan, moveDay, newRecipes, pickPrep, pickRecipe, placeMeal, placeText, prepDays, removeMeal, rerollSlot, setPrep, slotServings, togglePrepDay, usageOf } from '../lib/planner'
import { whole } from '../lib/format'
import { GroceryView } from './GroceryView'
import { Sheet } from './Sheet'
import { BottomSheet } from './BottomSheet'
import { TypeOwn } from './TypeOwn'
import { RecipePicker } from './RecipePicker'
import { FillSheet, KeepsLine, MealSheet, NewWeekSheet, WeekSheet, PrepsSheet, SHORT_DAYS, UsualSheet, prepNote } from './PlanSheets'
import type { PrintInk, PrintMode } from './PrintSheets'
import type { PlannedFor } from './RecipeDetail'
import { useNotices } from '../lib/undo'
import { dayOfMonth, mondayOf, planWeek, weekRange, weekTitle } from '../lib/week'
import { dropBoughtExtras } from '../lib/groceryChecks'
import { PrintCards } from './PrintCards'
import { Band } from './Band'
import { Icon } from './Icon'
import { toneFor } from './DishIcon'
import { RecipeMark, useFavorites } from '../lib/favorites'

/** The panel open over the week. */
type Open =
  | { kind: 'add'; day: number; meal: WeekMeal }
  | { kind: 'addPrep'; prep: PrepKey; day?: number }
  | { kind: 'meal'; day: number; meal: WeekMeal }
  | { kind: 'preps'; day?: number }
  | { kind: 'fill' | 'new' | 'usual' | 'print' | 'cards' | 'shopping' | 'week' }

/** How long to hold a day's dots before it lifts, and how far a finger may stray meanwhile. */
const HOLD_MS = 300
const HOLD_SLOP = 8

const ADDS = ['breakfast', 'lunch', 'dinner'] as const

export function PlanView({
  usual,
  setUsual,
  plan: saved,
  change,
  openRecipe,
  print,
  ink,
  setInk,
  printed,
  setPrinted,
}: {
  usual: UsualServings
  setUsual: (u: UsualServings) => void
  plan: WeekPlan | null
  /** Saves the week. With `undoText`, the change can be undone. */
  change: (p: WeekPlan, undoText?: string, alsoUndo?: () => void) => void
  openRecipe: (id: string, planned?: PlannedFor) => void
  print: (mode: PrintMode, cards?: string[]) => void
  ink: PrintInk
  setInk: (ink: PrintInk) => void
  /** Recipe ids whose cards were printed before. */
  printed: string[]
  setPrinted: (update: (was: string[]) => string[]) => void
}) {
  const { show } = useNotices()
  const fav = useFavorites()
  const blank = useMemo(() => emptyPlan(usual), [usual])
  const week = planWeek(saved ?? blank)
  // Every change saves the week's date with it, so weeks from older versions get one.
  const plan = useMemo(() => ({ ...(saved ?? blank), weekOf: week }), [saved, blank, week])
  const [open, setOpen] = useState<Open | null>(null)
  const close = useCallback(() => setOpen(null), [])

  const move = (from: number, to: number) => change(moveDay(plan, from, to), `Traded ${DAY_NAMES[from]} and ${DAY_NAMES[to]}`)
  const placed = plan.days.some((d) => d.enabled)
  const usedIds = [...usageOf(plan).keys()]
  const todayIndex = week === mondayOf(new Date()) ? (new Date().getDay() + 6) % 7 : -1

  // Dragging a day by its handle: hold it until the row lifts, then the row follows the finger;
  // dropping it on another day trades the two. A brush or a scroll that starts there does nothing.
  const [drag, setDrag] = useState<{ from: number; dy: number; over: number | null } | null>(null)
  const start = useRef({ x: 0, y: 0, scroll: 0 })
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const lifted = useRef(false)
  const dragged = useRef(false)
  const letGo = () => {
    clearTimeout(hold.current)
    lifted.current = false
    setDrag(null)
  }
  useEffect(() => () => clearTimeout(hold.current), [])
  // Touches on a handle scroll the page as usual until the row lifts. React's own touch
  // listeners can't stop scrolling, so this one is added directly.
  const stopScroll = useCallback((e: TouchEvent) => {
    if (lifted.current) e.preventDefault()
  }, [])
  const keepStill = useCallback((el: HTMLElement | null) => {
    el?.addEventListener('touchmove', stopScroll, { passive: false })
  }, [stopScroll])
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
      if (e.button !== 0 || !e.isPrimary) return
      const { currentTarget: el, pointerId } = e
      start.current = { x: e.clientX, y: e.clientY, scroll: window.scrollY }
      dragged.current = false
      clearTimeout(hold.current)
      hold.current = setTimeout(() => {
        if (!el.isConnected) return
        el.setPointerCapture(pointerId)
        lifted.current = dragged.current = true
        start.current.scroll = window.scrollY
        setDrag({ from: di, dy: 0, over: null })
      }, HOLD_MS)
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (!lifted.current) {
        if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > HOLD_SLOP) clearTimeout(hold.current)
        return
      }
      if (e.clientY < 90) window.scrollBy(0, -12)
      else if (e.clientY > window.innerHeight - 110) window.scrollBy(0, 12)
      setDrag({ from: di, dy: e.clientY - start.current.y + window.scrollY - start.current.scroll, over: dayAt(e.clientY, di) })
    },
    onClick: () => {
      // A quick tap (not the end of a drag): say how the dots work.
      if (!dragged.current) show('Hold the dots, then drag onto another day to trade them.')
    },
    onPointerUp: () => {
      if (lifted.current && drag?.from === di && drag.over !== null) move(di, drag.over)
      letGo()
    },
    onPointerCancel: letGo,
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const to = e.key === 'ArrowUp' ? di - 1 : e.key === 'ArrowDown' ? di + 1 : -1
      if (to >= 0 && to < 7) {
        e.preventDefault()
        move(di, to)
        // Stay with the day that moved, so pressing again carries it further.
        document.querySelector<HTMLElement>(`[data-day="${to}"] .drag-handle`)?.focus()
      }
    },
  })
  const handle = (di: number) =>
    (
      <button type="button" ref={keepStill} className="drag-handle" aria-label={`Move ${DAY_NAMES[di]}: hold, then drag onto another day, or use the arrow keys`} {...dragHandlers(di)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
      </button>
    )
  const dragStyle = (di: number) => (drag?.from === di ? { transform: `translateY(${drag.dy}px)` } : undefined)
  const dragClass = (di: number) => (drag?.from === di ? ' dragging' : drag?.over === di ? ' drop-target' : '')

  const nameOf = (slot: PlannedMeal | PrepBatch | undefined) => slot && (('text' in slot && slot.text) || getRecipe(slot.recipeId)?.name)
  const replaced = (old: string | undefined | false) => (old ? `Replaced ${old}` : undefined)
  const place = (day: number, meal: WeekMeal, id: string, kinds: string[]) => {
    const old = plan.days[day].enabled ? plan.days[day].meals[meal] : undefined
    change(placeMeal(plan, day, meal, id, usual[mealTypeOf(meal) as keyof UsualServings] ?? usual.dinner, kinds), old?.recipeId === id ? undefined : replaced(nameOf(old)))
    close()
  }
  /** A new prep starts on the day it was opened from, unless that day has a lunch by now; a changed one keeps its days. */
  const placePrep = (key: PrepKey, day: number | undefined, id: string, kinds: string[]) => {
    const next = setPrep(plan, key, id, kinds)
    const needsLunch = day !== undefined && !PREP_KEYS.some((k) => prepDays(plan.days, k).includes(day))
    change(needsLunch && !prepDays(plan.days, key).length ? togglePrepDay(next, key, day, usual.lunch) : next, plan.prep?.[key]?.recipeId === id ? undefined : replaced(nameOf(plan.prep?.[key])))
    setOpen({ kind: 'preps', day })
  }

  const body = () => {
    if (!open) return null
    switch (open.kind) {
      case 'add': {
        const { day, meal } = open
        const current = plan.days[day].meals[meal]
        return (
          <BottomSheet title={`${mealName(meal)} on ${DAY_NAMES[day]}`} onClose={close}>
            {(meal === 'breakfast' || meal === 'dinner') && !current?.text && (
              <TypeOwn
                label="Type your own"
                action="Add"
                onSave={(text) => {
                  change(placeText(plan, day, meal, text))
                  close()
                }}
              />
            )}
            <RecipePicker
              meal={mealTypeOf(meal)}
              startKinds={current?.kinds ?? []}
              used={usedIds}
              onPick={(id, kinds) => place(day, meal, id, kinds)}
              onRandom={(kinds) => {
                const id = pickRecipe(RECIPES, meal, kinds, usageOf(plan), Math.random, current?.recipeId, fav.prefs)
                if (id) place(day, meal, id, kinds)
              }}
            />
          </BottomSheet>
        )
      }
      case 'addPrep': {
        const { prep, day } = open
        const batch = plan.prep?.[prep]
        const covered = prepDays(plan.days, prep)
        const days = covered.length || day === undefined ? covered : [day]
        return (
          <BottomSheet title={`Lunch ${prepName(prep).toLowerCase()}`} onClose={() => setOpen({ kind: 'preps', day })}>
            <RecipePicker
              meal="lunch"
              prepDays={days}
              startKinds={batch?.kinds ?? []}
              used={usedIds}
              onPick={(id, kinds) => placePrep(prep, day, id, kinds)}
              onRandom={(kinds) => {
                const id = pickPrep(RECIPES, days, kinds, usageOf(plan), Math.random, batch?.recipeId, fav.prefs)
                if (id) placePrep(prep, day, id, kinds)
              }}
            />
          </BottomSheet>
        )
      }
      case 'meal': {
        const { day, meal } = open
        const name = `${DAY_NAMES[day]} ${mealTypeOf(meal)}`
        return (
          <MealSheet
            plan={plan}
            day={day}
            meal={meal}
            onChange={change}
            openRecipe={(id, planned) => {
              close()
              openRecipe(id, planned)
            }}
            onSwap={() => change(rerollSlot(RECIPES, plan, day, meal, Math.random, fav.prefs), `Swapped ${name}`)}
            onChoose={() => setOpen({ kind: 'add', day, meal })}
            onPreps={() => setOpen({ kind: 'preps' })}
            onRemove={() => {
              change(removeMeal(plan, day, meal), `Removed ${name}`)
              close()
            }}
            onClose={close}
          />
        )
      }
      case 'preps':
        return <PrepsSheet plan={plan} usual={usual} day={open.day} onChange={change} onChoose={(prep) => setOpen({ kind: 'addPrep', prep, day: open.day })} onClose={close} />
      case 'fill':
        return (
          <FillSheet
            plan={plan}
            usual={usual}
            onFill={(next, n) => {
              change(next, `Added ${n} ${n === 1 ? 'meal' : 'meals'}`)
              close()
            }}
            onClose={close}
          />
        )
      case 'new': {
        const start = (next: WeekPlan, weekOf: string) => {
          change({ ...next, weekOf }, 'Started a new week', dropBoughtExtras(plan))
          close()
          window.scrollTo({ top: 0 })
        }
        return <NewWeekSheet plan={plan} onSame={(w) => start(newRecipes(RECIPES, plan, Math.random, fav.prefs), w)} onEmpty={(w) => start(emptyPlan(usual), w)} onClose={close} />
      }
      case 'week':
        return (
          <WeekSheet
            week={week}
            onPick={(weekOf) => {
              change({ ...plan, weekOf })
              close()
            }}
            onClose={close}
          />
        )
      case 'usual':
        return <UsualSheet usual={usual} onChange={setUsual} onClose={close} />
      case 'print':
        return (
          <BottomSheet title="Print" onClose={close}>
            <div className="ink-switch" role="radiogroup" aria-label="Print in">
              {(['color', 'bw'] as const).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={ink === k} className={ink === k ? 'on' : ''} onClick={() => setInk(k)}>
                  <span className={`ink-dot ${k}`} aria-hidden="true" />
                  {k === 'color' ? 'Color' : 'Black & white'}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="primary big"
              onClick={() => {
                close()
                print('menu')
              }}
            >
              <Icon name="print" />
              Week &amp; shopping list
            </button>
            <button type="button" className="pill" onClick={() => setOpen({ kind: 'cards' })}>
              Recipe cards…
            </button>
          </BottomSheet>
        )
      case 'cards':
        return (
          <Sheet title="Print recipe cards" onClose={close}>
            <PrintCards
              plan={plan}
              printed={printed}
              onForget={(ids) => setPrinted((was) => was.filter((id) => !ids.includes(id)))}
              onPrint={(keys) => {
                close()
                print('recipes', keys)
              }}
            />
          </Sheet>
        )
      case 'shopping':
        return (
          <Sheet title="Shopping list" onClose={close}>
            <GroceryView plan={plan} />
          </Sheet>
        )
    }
  }

  return (
    <>
      <Band>
        <div className="band-head">
          <h1>{weekTitle(week)}</h1>
          <button type="button" className="band-date" aria-label={`${weekRange(week)}. Change which week this is.`} onClick={() => setOpen({ kind: 'week' })}>
            {weekRange(week)}
            <Icon name="chevron" size={18} />
          </button>
        </div>
        <div className="band-actions">
          <button type="button" className="band-pill" onClick={() => setOpen({ kind: 'fill' })}>
            <Icon name="shuffle" size={18} />
            Fill my week
          </button>
          <button type="button" className="band-pill ghost" onClick={() => setOpen({ kind: 'shopping' })}>
            <Icon name="basket" size={18} />
            Shopping list
          </button>
        </div>
      </Band>
      <button type="button" className="preps-card" onClick={() => setOpen({ kind: 'preps' })}>
        <span className="row-between">
          <strong>Lunch preps</strong>
          <span className="change">{PREP_KEYS.some((k) => plan.prep?.[k]) ? 'Change' : 'Pick a lunch'}</span>
        </span>
        {PREP_KEYS.map((key) => {
          const batch = plan.prep?.[key]
          return (
            <span key={key} className="block">
              <b className="block">
                {prepName(key)}: {batch ? (getRecipe(batch.recipeId)?.name ?? 'Recipe not found') : 'none yet'}
              </b>
              {batch && <span className="muted block">{prepNote(plan, key)}</span>}
              <KeepsLine plan={plan} prep={key} brief />
            </span>
          )
        })}
      </button>
      <div className="week-list">
        {plan.days.map((day, di) => {
          const meals = day.enabled ? WEEK_MEALS.filter((m) => day.meals[m]) : []
          const adds = ADDS.filter((a) => !meals.some((m) => mealTypeOf(m) === a))
          const kcal = (m: WeekMeal) => getRecipe(day.meals[m]?.recipeId)?.nutrition.perServing.kcal ?? 0
          // With both preps on one day each person eats one of them, so count their average.
          const bothPreps = meals.includes('prepA') && meals.includes('prepB')
          // Typed meals have no calories, so a day with one has no honest total.
          const typed = meals.some((m) => day.meals[m]!.text)
          const dayKcal = meals.reduce((sum, m) => sum + (bothPreps && prepOf(m) ? kcal(m) / 2 : kcal(m)), 0)
          return (
            <section key={di} data-day={di} aria-label={DAY_NAMES[di]} className={'day-row' + dragClass(di)} style={dragStyle(di)}>
              <div className="day-side">
                <h2 className={di === todayIndex ? 'today' : ''} aria-current={di === todayIndex ? 'date' : undefined}>
                  {SHORT_DAYS[di]}
                  <small>{dayOfMonth(week, di)}</small>
                </h2>
                {handle(di)}
              </div>
              <div className="day-main">
                {meals.map((m) => {
                  const slot = day.meals[m]!
                  const recipe = getRecipe(slot.recipeId)
                  const type = mealTypeOf(m)
                  const prep = prepOf(m)
                  return (
                    <button key={m} type="button" className="meal-row" onClick={() => setOpen({ kind: 'meal', day: di, meal: m })}>
                      <span>
                        <small className={`tone-${toneFor(type)}`}>{prep ? `Lunch, ${prepName(prep).toLowerCase()}` : mealName(m)}</small>
                        <strong>
                          {recipe && <RecipeMark id={recipe.id} />}
                          {slot.text ?? recipe?.name ?? 'Recipe not found'}
                        </strong>
                      </span>
                      {!slot.text && <span className="muted">for {slotServings(plan, slot)}</span>}
                    </button>
                  )
                })}
                <div className="day-adds">
                  {adds.map((a) => (
                    <button key={a} type="button" className="add-meal" aria-label={`Add ${a} on ${DAY_NAMES[di]}`} onClick={() => setOpen(a === 'lunch' ? { kind: 'preps', day: di } : { kind: 'add', day: di, meal: a })}>
                      + {mealName(a)}
                    </button>
                  ))}
                  {meals.length > 0 && !typed && <span className="muted day-kcal">≈ {whole(dayKcal)} kcal each</span>}
                </div>
              </div>
            </section>
          )
        })}
      </div>
      <div className="two-up week-actions">
        <button type="button" className="primary" onClick={() => setOpen({ kind: 'shopping' })}>
          <Icon name="basket" />
          Shopping list
        </button>
        <button type="button" className="pill" disabled={!placed} onClick={() => setOpen({ kind: 'print' })}>
          Print
        </button>
        <button type="button" className="pill" onClick={() => setOpen({ kind: 'usual' })}>
          Usual servings
        </button>
        <button type="button" className="pill" disabled={!placed} onClick={() => setOpen({ kind: 'new' })}>
          Start a new week
        </button>
      </div>
      {body()}
    </>
  )
}
