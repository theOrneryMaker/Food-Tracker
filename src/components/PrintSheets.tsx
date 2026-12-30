import { useLayoutEffect, useRef } from 'react'
import type { Recipe, WeekPlan } from '../types'
import { DAY_NAMES, WEEK_MEALS, mealTypeOf, prepName, prepOf } from '../types'
import { getRecipe } from '../lib/recipes'
import { plannedRecipes, prepAdvice } from '../lib/planner'
import { dayRange, formatBatches, round, storageText } from '../lib/format'
import { buildGroceryList, itemAmountText, type ExtraItem } from '../lib/grocery'
import { Icon } from './Icon'
import { amountText } from '../lib/share'
import { useUnits } from '../lib/units'
import { DishIcon, toneFor } from './DishIcon'

export type PrintMode = 'menu' | 'recipes'
/** Full color, or black and white to save colored ink. */
export type PrintInk = 'color' | 'bw'

/** Names one recipe card: a prep batch, or a recipe at a serving size. */
export const cardKey = (c: { recipe: { id: string }; prep?: string; servings: number }) => `${c.recipe.id}:${c.prep ?? c.servings}`


const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Reads what the Groceries tab has saved: items already checked off, and extra items. */
function savedGroceryState(plan: WeekPlan): { have: Record<string, boolean>; extras: ExtraItem[] } {
  const read = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(`food-tracker:v1:${key}`)
      return raw ? (JSON.parse(raw) as T) : fallback
    } catch {
      return fallback
    }
  }
  const checks = read<{ planCreatedAt: string | null; have: Record<string, boolean> }>('grocery-checks', { planCreatedAt: null, have: {} })
  return { have: checks.planCreatedAt === plan.createdAt ? checks.have : {}, extras: read<ExtraItem[]>('grocery-extras', []) }
}

const fits = (box: HTMLElement) => box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1

/** Shrinks the text inside `.fit` boxes until each fits its space (down to a readable minimum). */
function useFitText(ref: React.RefObject<HTMLElement | null>, max: number, min: number) {
  useLayoutEffect(() => {
    for (const box of ref.current?.querySelectorAll<HTMLElement>('.fit') ?? []) {
      for (let pt = max; pt >= min; pt -= 0.25) {
        box.style.setProperty('--fit-font', `${pt}pt`)
        if (fits(box)) break
      }
    }
  })
}

/**
 * Sizes the shopping list and fills the rest of it with blank checkbox lines to
 * write in. Each section keeps at least two (the last, "Other", three), and the
 * text shrinks to make room for them; any space left over is handed out to the
 * sections in turn until the half page is full.
 */
function useShoppingList(ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const box = ref.current?.querySelector<HTMLElement>('.shop-list')
    if (!box) return
    const clear = () => box.querySelectorAll('.write-in').forEach((li) => li.remove())
    const lists = [...box.querySelectorAll<HTMLUListElement>('ul')]
    const add = (ul: HTMLUListElement) => {
      const li = document.createElement('li')
      li.className = 'write-in'
      li.innerHTML = '<span class="box"></span><span class="dots"></span>'
      ul.append(li)
      return li
    }
    const reserve = () => lists.forEach((ul, i) => {
      for (let k = i === lists.length - 1 ? 3 : 2; k > 0; k--) add(ul)
    })
    let reserved = true
    for (let pt = 10; ; pt -= 0.25) {
      box.style.setProperty('--fit-font', `${pt}pt`)
      clear()
      if (reserved) reserve()
      if (fits(box)) break
      if (pt <= 6.5) {
        if (!reserved) break
        reserved = false // too long for the minimum write-in lines: fit the items alone
        pt = 10.25
      }
    }
    for (let n = 0; n < 400 && lists.length; n++) {
      const li = add(lists[n % lists.length])
      if (!fits(box)) {
        li.remove()
        break
      }
    }
  })
}

/**
 * One landscape letter sheet, cut down the middle: the week at a glance on the
 * left half and the shopping list with checkboxes on the right half.
 * Every day keeps its row, so blank days print as space to write in.
 */
export function PrintMenu({ plan, ink = 'color' }: { plan: WeekPlan; ink?: PrintInk }) {
  const [units] = useUnits()
  const ref = useRef<HTMLElement>(null)
  useFitText(ref, 10, 6)
  useShoppingList(ref)
  const { have, extras } = savedGroceryState(plan)
  const aisles = buildGroceryList(plan, getRecipe)
    .map((a) => ({ ...a, items: a.items.filter((i) => !have[i.key]) }))
    .filter((a) => a.items.length > 0)
  const extraNeed = extras.filter((e) => !have[e.id])
  return (
    <section className={`print-sheet print-week-sheet ink-${ink}`} ref={ref}>
      <div className="week-half">
        <h1 className="print-title">
          <span className="print-badge green">
            <Icon name="plan" size={22} />
          </span>
          This week’s meals
        </h1>
        <ol className="week-rows">
          {plan.days.map((d, i) => {
            const meals = d.enabled ? WEEK_MEALS.filter((m) => d.meals[m]) : []
            const main = [...meals].reverse().map((m) => getRecipe(d.meals[m]!.recipeId)).find(Boolean)
            return (
              <li key={i} className={`day-${i % 3}${meals.length ? '' : ' blank'}`}>
                <span className="day-block">{DAY_SHORT[i]}</span>
                {main ? <DishIcon recipe={main} tone="print" size={22} /> : <span className="dish tone-print">{meals.length > 0 && <Icon name="pencil" size={20} />}</span>}
                <div className="day-meals fit">
                  {meals.map((m) => {
                    const r = getRecipe(d.meals[m]!.recipeId)
                    const type = mealTypeOf(m)
                    const prep = prepOf(m)
                    return (
                      <p key={m}>
                        <b className={`tone-${toneFor(type)}`}>{cap(type)}</b> {d.meals[m]!.text ?? r?.name ?? '—'}
                        {prep && <small> · {prepName(prep)}</small>}
                      </p>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="shop-half">
        <h1 className="print-title tomato">
          <span className="print-badge tomato">
            <Icon name="basket" size={22} />
          </span>
          Shopping list
        </h1>
        <div className="shop-list">
          {aisles.map((a) => (
            <section key={a.aisle}>
              <h2>{a.aisle}</h2>
              <ul>
                {a.items.map((i) => (
                  <li key={i.key}>
                    <span className="box" />
                    <span>
                      {i.name} <small>{itemAmountText(i, units)}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {extraNeed.length > 0 && (
            <section>
              <h2>Extras</h2>
              <ul>
                {extraNeed.map((e) => (
                  <li key={e.id}>
                    <span className="box" />
                    <span>{e.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(extraNeed.length === 0) && (
            <section>
              <h2>Other</h2>
              <ul />
            </section>
          )}
        </div>
      </div>
    </section>
  )
}

/** Shrinks each card's text until it fits its half page (down to a readable minimum). */
function useFitCards(ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    for (const card of ref.current?.querySelectorAll<HTMLElement>('.print-recipe') ?? []) {
      for (let pt = 10.5; pt >= 6.5; pt -= 0.25) {
        card.style.setProperty('--card-font', `${pt}pt`)
        if (card.scrollHeight <= card.clientHeight + 1) break
      }
    }
  })
}

/** The week's recipes as half-page cards, two per sheet, with amounts scaled for the household. */
export function PrintRecipes({ plan, ink = 'color', only }: { plan: WeekPlan; ink?: PrintInk; only?: string[] }) {
  const [units] = useUnits()
  const ref = useRef<HTMLElement>(null)
  useFitCards(ref)
  return (
    <section className={`print-sheet print-recipes-sheet ink-${ink}`} ref={ref}>
      {plannedRecipes(plan, getRecipe).filter((c) => !only || only.includes(cardKey(c))).map(({ recipe: r, batches, servings, servedAt, prep }) => {
        const days = servedAt.map((s) => s.day)
        const advice = prep ? prepAdvice(r, days) : null
        return (
        <article key={cardKey({ recipe: r, prep, servings })} className="print-recipe">
          <header className="card-head">
            <DishIcon recipe={r} tone="print" size={24} />
            <h1>
              {prep && `${prepName(prep)}: `}
              {r.name}
            </h1>
          </header>
          <p className="meta">
            {prep
              ? `Lunch ${dayRange(days)} · pack ${servings} containers`
              : `${servedAt.map((s) => `${DAY_NAMES[s.day]} ${s.meal}`).join(' · ')} · for ${servings}`}
          </p>
          <p className="meta">
            {r.prepMinutes + r.cookMinutes} min ({r.prepMinutes} prep, {r.cookMinutes} cook) · {round(r.nutrition.perServing.kcal)} kcal per
            serving · makes {round(r.servings * batches, 1)} servings
            {batches !== 1 && ` (${formatBatches(batches)})`}
          </p>
          {advice && (
            <p className="meta">
              {storageText(r)}.{' '}
              {advice.status === 'freeze' && `Fridge ${dayRange(advice.fridge)}; freeze ${dayRange(advice.freeze)} and thaw in the fridge the night before.`}
              {advice.status === 'bad' && 'Won’t keep for all these days.'}
              {r.storage.tip && ` ${r.storage.tip}`}
            </p>
          )}
          <div className="card-body">
          <div>
          <h2>Ingredients</h2>
          <ul>
            {r.ingredients.map((i, idx) => {
              const amt = amountText(i, batches, units)
              return (
                <li key={idx}>
                  <b>{amt}</b> {i.name}
                  {i.note && `, ${i.note}`}
                  {i.optional && ' (optional)'}
                </li>
              )
            })}
          </ul>
          </div>
          <div>
          <h2>Steps</h2>
          <ol>
            {r.steps.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ol>
          {batches !== 1 && <p className="fine">Amounts are scaled to {formatBatches(batches)}; the steps are written for one batch.</p>}
          </div>
          </div>
        </article>
        )
      })}
    </section>
  )
}

/** One recipe as a half-page card (top half of the sheet), at the servings chosen on screen. */
export function PrintOneRecipe({ recipe: r, servings, ink = 'color' }: { recipe: Recipe; servings: number; ink?: PrintInk }) {
  const [units] = useUnits()
  const ref = useRef<HTMLElement>(null)
  useFitCards(ref)
  const factor = servings / r.servings
  return (
    <section className={`print-sheet print-recipes-sheet ink-${ink}`} ref={ref}>
      <article className="print-recipe">
        <header className="card-head">
          <DishIcon recipe={r} tone="print" size={24} />
          <h1>{r.name}</h1>
        </header>
        <p className="meta">
          {r.prepMinutes + r.cookMinutes} min ({r.prepMinutes} prep, {r.cookMinutes} cook) · {round(r.nutrition.perServing.kcal)} kcal per serving ·
          serves {round(servings, 1)}
        </p>
        <p className="meta">{storageText(r)}{r.storage.tip && `. ${r.storage.tip}`}</p>
        <div className="card-body">
          <div>
            <h2>Ingredients</h2>
            <ul>
              {r.ingredients.map((i, idx) => (
                <li key={idx}>
                  <b>{amountText(i, factor, units)}</b> {i.name}
                  {i.note && `, ${i.note}`}
                  {i.optional && ' (optional)'}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Steps</h2>
            <ol>
              {r.steps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ol>
            {factor !== 1 && <p className="fine">Amounts are scaled from {r.servings} servings; the steps are written for the original amounts.</p>}
            {r.notes && <p className="fine">Note: {r.notes}</p>}
          </div>
        </div>
      </article>
    </section>
  )
}
