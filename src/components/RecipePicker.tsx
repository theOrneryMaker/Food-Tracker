import { useMemo, useState } from 'react'
import type { PlannableMeal, Recipe } from '../types'
import { RECIPES } from '../lib/recipes'
import { candidatesFor, prepAdvice, prepCandidates } from '../lib/planner'
import { round, storageText } from '../lib/format'
import { RecipeMark, useFavorites } from '../lib/favorites'

const PREP_BADGE = { ok: '✅ Keeps for these days', freeze: '🧊 Freeze some', bad: '⚠️ Won’t keep' } as const

export function RecipePicker({
  meal,
  profiles,
  onPick,
  prepDays,
}: {
  meal: PlannableMeal
  profiles: string[]
  onPick: (id: string) => void
  /** Picking for a lunch prep covering these days: show how well each recipe keeps. */
  prepDays?: number[]
}) {
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const fav = useFavorites()
  const list = useMemo(() => {
    const fits = prepDays ? prepCandidates(RECIPES, profiles) : candidatesFor(RECIPES, meal, profiles)
    const base = all ? RECIPES : fits
    const needle = q.trim().toLowerCase()
    // for a prep, ones that keep first; then favorites, liked, others, kept-out last; then A to Z
    const keeps = (r: Recipe) => (prepDays ? { ok: 0, freeze: 1, bad: 2 }[prepAdvice(r, prepDays).status] : 0)
    const rank = (id: string) => (fav.ids.includes(id) ? 0 : fav.liked.includes(id) ? 1 : fav.disliked.includes(id) ? 3 : 2)
    return base
      .filter((r) => !needle || r.name.toLowerCase().includes(needle))
      .sort((a, b) => keeps(a) - keeps(b) || rank(a.id) - rank(b.id) || a.name.localeCompare(b.name))
  }, [all, q, meal, profiles, prepDays, fav.ids, fav.liked, fav.disliked])
  return (
    <div className="picker">
      <input type="search" placeholder="Search recipes" value={q} onChange={(e) => setQ(e.target.value)} />
      <label className="check-line">
        <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show all recipes, not just ones that
        fit this {prepDays ? 'prep' : `${meal} and day`}
      </label>
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => onPick(r.id)}>
              <strong>
                <RecipeMark id={r.id} />
                {r.name}
              </strong>
              <span className="muted">
                {round(r.nutrition.perServing.kcal)} kcal/serving · {r.prepMinutes + r.cookMinutes} min
              </span>
              {prepDays && (
                <span className={`keeps-line ${prepAdvice(r, prepDays).status}`}>
                  {PREP_BADGE[prepAdvice(r, prepDays).status]} · {storageText(r)}
                </span>
              )}
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted">No recipes match.</li>}
      </ul>
    </div>
  )
}
