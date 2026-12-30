import { useMemo, useState } from 'react'
import type { WeekPlan } from '../types'
import { getRecipe } from '../lib/recipes'
import { buildGroceryList, groceryText, itemAmountText, type ExtraItem } from '../lib/grocery'
import { plannedRecipes } from '../lib/planner'
import { prepName } from '../types'
import { formatBatches } from '../lib/format'
import { useUnits } from '../lib/units'
import { UnitSwitch } from './UnitSwitch'
import { Icon } from './Icon'
import { useNotices } from '../lib/undo'
import { isNativeApp, shareText } from '../lib/native'
import { usePersistentState } from '../lib/storage'

interface Checks {
  planCreatedAt: string | null
  have: Record<string, boolean>
}

export function GroceryView({ plan }: { plan: WeekPlan }) {
  const [checks, setChecks] = usePersistentState<Checks>('grocery-checks', () => ({ planCreatedAt: null, have: {} }))
  const [extras, setExtras] = usePersistentState<ExtraItem[]>('grocery-extras', () => [])
  const [hideHave, setHideHave] = usePersistentState('grocery-hide-have', () => false)
  const [newItem, setNewItem] = useState('')
  const [units] = useUnits()
  const [status, setStatus] = useState('')

  const aisles = useMemo(() => (buildGroceryList(plan, getRecipe)), [plan])
  const cooks = useMemo(() => (plannedRecipes(plan, getRecipe)), [plan])
  // A new week starts with nothing checked; swapping single meals keeps checks.
  const have = checks.planCreatedAt === plan.createdAt ? checks.have : {}
  const setHave = (key: string, value: boolean) =>
    setChecks({ planCreatedAt: plan.createdAt, have: { ...have, [key]: value } })

  const allItems = aisles.flatMap((a) => a.items)
  const total = allItems.length + extras.length
  const haveCount = allItems.filter((i) => have[i.key]).length + extras.filter((e) => have[e.id]).length
  const text = () => groceryText(aisles, have, extras, units)

  const { show } = useNotices()
  const share = async () => {
    try {
      const how = await shareText('Shopping list', text())
      setStatus(how === 'copied' ? 'Copied. Paste it into a text or email.' : '')
    } catch {
      setStatus(isNativeApp ? 'Couldn’t share the list. Try again.' : 'Couldn’t share the list. Try Download instead.')
    }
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

  const extrasCard = () => (
    <section className="card aisle">
      <h2>Extras</h2>
      <ul className="grocery">
        {extras
          .filter((x) => !(hideHave && have[x.id]))
          .map((x) => (
            <li key={x.id} className={have[x.id] ? 'have' : ''}>
              <label>
                <input type="checkbox" checked={!!have[x.id]} onChange={(e) => setHave(x.id, e.target.checked)} />
                <span className="g-name">
                  <span className="g-item">{x.name}</span>
                </span>
              </label>
              <button type="button" className="icon-btn no-print" aria-label={`Remove ${x.name}`} onClick={() => {
                setExtras(extras.filter((y) => y.id !== x.id))
                show(`Removed ${x.name}`, () => setExtras((now) => [...now.filter((y) => y.id !== x.id), x]))
              }}>
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
      </ul>
      <form className="add-extra no-print" onSubmit={addExtra}>
        <input aria-label="Add something else" placeholder="Add something else (milk, paper towels…)" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
        <button type="submit">Add</button>
      </form>
    </section>
  )

  if (total === 0)
    return (
      <>
        <p className="flush">Nothing to buy yet. Add meals to the week and their ingredients show up here.</p>
        {extrasCard()}
      </>
    )

  return (
    <>
      <p className="intro">
        <strong>{total - haveCount} to buy</strong>
        {haveCount > 0 && `, ${haveCount} on hand`}. Check off what you already have.
      </p>

      <div className="toolbar no-print">
        <button type="button" onClick={share}>
          <Icon name="share" size={18} />
          Share
        </button>
        {!isNativeApp && (
          <button type="button" onClick={download}>
            <Icon name="download" size={18} />
            Download
          </button>
        )}
      </div>
      <p className="status no-print" role="status">{status}</p>
      <UnitSwitch />
      <div className="row-between no-print">
        <label className="check-line">
          <input type="checkbox" checked={hideHave} onChange={(e) => setHideHave(e.target.checked)} /> Hide what's on hand
        </label>
        {haveCount > 0 && (
          <button type="button" className="link" onClick={() => {
            setChecks({ planCreatedAt: plan.createdAt, have: {} })
            show('Unchecked everything', () => setChecks({ planCreatedAt: plan.createdAt, have }))
          }}>
            Uncheck all
          </button>
        )}
      </div>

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
                      <span className="g-item">{i.name}</span>
                      <small>
                        {i.recipes.slice(0, 2).join(', ')}
                        {i.recipes.length > 2 && ` +${i.recipes.length - 2} more`}
                      </small>
                    </span>
                    <span className="g-amt">{itemAmountText(i, units)}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {extrasCard()}

      <section className="card no-print">
        <h2>Cooking this week</h2>
        <ul className="cooks">
          {cooks.map(({ recipe, batches: b, servings, times, prep }) => (
            <li key={`${recipe.id}:${prep ?? servings}`}>
              <strong>{recipe.name}</strong>
              <span className="muted">
                {prep && `${prepName(prep)} · `}
                {servings} servings, {formatBatches(b) || '1 batch'}
                {times > 1 && `, ${times} times`}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
