import { useMemo, useState } from 'react'
import type { WeekPlan } from '../types'
import { getRecipe } from '../lib/recipes'
import { buildGroceryList, groceryText, itemAmountText, type ExtraItem } from '../lib/grocery'
import { plannedRecipes } from '../lib/planner'
import { prepName } from '../types'
import { formatBatches } from '../lib/format'
import { usePersistentState } from '../lib/storage'

interface Checks {
  planCreatedAt: string | null
  have: Record<string, boolean>
}

export function GroceryView({ plan, goToPlan }: { plan: WeekPlan | null; goToPlan: () => void }) {
  const [checks, setChecks] = usePersistentState<Checks>('grocery-checks', () => ({ planCreatedAt: null, have: {} }))
  const [extras, setExtras] = usePersistentState<ExtraItem[]>('grocery-extras', () => [])
  const [hideHave, setHideHave] = usePersistentState('grocery-hide-have', () => false)
  const [newItem, setNewItem] = useState('')
  const [status, setStatus] = useState('')

  const aisles = useMemo(() => (plan ? buildGroceryList(plan, getRecipe) : []), [plan])
  const cooks = useMemo(() => (plan ? plannedRecipes(plan, getRecipe) : []), [plan])
  // A new week starts with nothing checked; swapping single meals keeps checks.
  const have = plan && checks.planCreatedAt === plan.createdAt ? checks.have : {}
  const setHave = (key: string, value: boolean) =>
    setChecks({ planCreatedAt: plan?.createdAt ?? null, have: { ...have, [key]: value } })

  if (!plan) {
    return (
      <>
        <div className="view-head">
          <h1>Groceries</h1>
        </div>
        <div className="card empty">
          <p>Generate a meal plan first, and its grocery list shows up here.</p>
          <button type="button" className="primary" onClick={goToPlan}>
            Plan the week
          </button>
        </div>
      </>
    )
  }

  const allItems = aisles.flatMap((a) => a.items)
  const total = allItems.length + extras.length
  const haveCount = allItems.filter((i) => have[i.key]).length + extras.filter((e) => have[e.id]).length
  const text = () => groceryText(aisles, have, extras)

  const share = async () => {
    const body = text()
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Grocery list', text: body })
        return
      }
      await navigator.clipboard.writeText(body)
      setStatus('Copied to clipboard')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setStatus('Could not share; try Download instead')
    }
    setTimeout(() => setStatus(''), 2500)
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `grocery-list-${plan.createdAt.slice(0, 10)}.txt`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const addExtra = (e: React.FormEvent) => {
    e.preventDefault()
    const name = newItem.trim()
    if (!name) return
    setExtras([...extras, { id: `extra:${Date.now()}`, name }])
    setNewItem('')
  }

  return (
    <>
      <div className="view-head">
        <h1>Groceries</h1>
        <span className="muted">
          {total - haveCount} to buy · {haveCount} on hand
        </span>
      </div>
      <p className="muted intro no-print">Check off anything you already have. Shared, printed and downloaded lists only show what's left to buy.</p>

      <div className="toolbar no-print">
        <button type="button" onClick={share}>
          📤 Share
        </button>
        <button type="button" onClick={download}>
          ⬇️ Download
        </button>
        <button type="button" onClick={() => window.print()}>
          🖨️ Print
        </button>
      </div>
      {status && <p className="status no-print" role="status">{status}</p>}
      <div className="row-between no-print">
        <label className="check-line">
          <input type="checkbox" checked={hideHave} onChange={(e) => setHideHave(e.target.checked)} /> Hide what's on hand
        </label>
        {haveCount > 0 && (
          <button type="button" className="link" onClick={() => setChecks({ planCreatedAt: plan.createdAt, have: {} })}>
            Uncheck all
          </button>
        )}
      </div>

      <h1 className="print-only">Grocery list</h1>
      {aisles.map(({ aisle, items }) => {
        const shown = items.filter((i) => !(hideHave && have[i.key]))
        if (!shown.length) return null
        return (
          <section key={aisle} className="card aisle">
            <h2>{aisle}</h2>
            <ul className="grocery">
              {shown.map((i) => (
                <li key={i.key} className={have[i.key] ? 'have' : ''}>
                  <label>
                    <input type="checkbox" checked={!!have[i.key]} onChange={(e) => setHave(i.key, e.target.checked)} />
                    <span className="g-name">
                      {i.name}
                      <small>{i.recipes.join(', ')}</small>
                    </span>
                    <span className="g-amt">{itemAmountText(i)}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      <section className="card aisle">
        <h2>Extras</h2>
        <ul className="grocery">
          {extras
            .filter((x) => !(hideHave && have[x.id]))
            .map((x) => (
              <li key={x.id} className={have[x.id] ? 'have' : ''}>
                <label>
                  <input type="checkbox" checked={!!have[x.id]} onChange={(e) => setHave(x.id, e.target.checked)} />
                  <span className="g-name">{x.name}</span>
                </label>
                <button type="button" className="icon-btn no-print" aria-label={`Remove ${x.name}`} onClick={() => setExtras(extras.filter((y) => y.id !== x.id))}>
                  ✕
                </button>
              </li>
            ))}
        </ul>
        <form className="add-extra no-print" onSubmit={addExtra}>
          <input placeholder="Add something else (milk, paper towels…)" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
          <button type="submit">Add</button>
        </form>
      </section>

      <section className="card no-print">
        <h2>Cooking this week</h2>
        <ul className="plain">
          {cooks.map(({ recipe, batches: b, servings, times, prep }) => (
            <li key={`${recipe.id}:${prep ?? servings}`}>
              {prep && `🥡 ${prepName(prep)}: `}
              {recipe.name}
              <span className="muted">
                {' '}
                · {servings} servings, {formatBatches(b) || '1 batch'}
                {times > 1 && `, ${times} times`}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
