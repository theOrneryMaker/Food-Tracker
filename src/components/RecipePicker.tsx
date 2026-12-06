import { useMemo, useState } from 'react'
import type { PlannableMeal } from '../types'
import { RECIPES } from '../lib/recipes'
import { candidatesFor } from '../lib/planner'
import { round } from '../lib/format'
import { useFavorites } from '../lib/favorites'

export function RecipePicker({
  meal,
  profiles,
  onPick,
}: {
  meal: PlannableMeal
  profiles: string[]
  onPick: (id: string) => void
}) {
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const fav = useFavorites()
  const list = useMemo(() => {
    const base = all ? RECIPES : candidatesFor(RECIPES, meal, profiles)
    const needle = q.trim().toLowerCase()
    // favorites first, then A to Z
    const rank = (id: string) => (fav.ids.includes(id) ? 0 : 1)
    return base
      .filter((r) => !needle || r.name.toLowerCase().includes(needle))
      .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name))
  }, [all, q, meal, profiles, fav.ids])
  return (
    <div className="picker">
      <input type="search" placeholder="Search recipes" value={q} onChange={(e) => setQ(e.target.value)} />
      <label className="check-line">
        <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show all recipes, not just ones that
        fit this {meal} and day
      </label>
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => onPick(r.id)}>
              <strong>
                {fav.ids.includes(r.id) && <span className="fav-mark" aria-label="Favorite">♥ </span>}
                {r.name}
              </strong>
              <span className="muted">
                {round(r.nutrition.perServing.kcal)} kcal/serving · {r.prepMinutes + r.cookMinutes} min
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted">No recipes match.</li>}
      </ul>
    </div>
  )
}
