import { useMemo, useState } from 'react'
import type { MealType, Recipe } from '../types'
import { PROFILES, RECIPES } from '../lib/recipes'
import { ChipGroup, toggle } from './Chips'
import { Icon } from './Icon'
import { candidatesFor, prepAdvice, prepCandidates } from '../lib/planner'
import { round, storageText } from '../lib/format'
import { RecipeMark, useFavorites } from '../lib/favorites'

const PREP_BADGE = { ok: '✅ Keeps for these days', freeze: '🧊 Freeze some', bad: '⚠️ Won’t keep' } as const

export function RecipePicker({
  meal,
  startKinds,
  used,
  onPick,
  onRandom,
  prepDays,
}: {
  meal: MealType
  /** Kinds of food to start with. */
  startKinds: string[]
  /** Recipes already in the week; listed last. */
  used: string[]
  onPick: (id: string, kinds: string[]) => void
  /** "Pick one for me". */
  onRandom: (kinds: string[]) => void
  /** Picking for a lunch prep covering these days: show how well each recipe keeps. */
  prepDays?: number[]
}) {
  const [kinds, setKinds] = useState(startKinds)
  const [all, setAll] = useState(false)
  const [q, setQ] = useState('')
  const fav = useFavorites()
  const fits = useMemo(() => (prepDays ? prepCandidates(RECIPES, kinds) : candidatesFor(RECIPES, meal, kinds)), [prepDays, meal, kinds])
  const canPick = fits.some((r) => !fav.disliked.includes(r.id))
  const list = useMemo(() => {
    const base = all ? RECIPES : fits
    const needle = q.trim().toLowerCase()
    // for a prep, ones that keep first; then ones not in the week yet, favorites, liked, others, kept-out last; then A to Z
    const keeps = (r: Recipe) => (prepDays ? { ok: 0, freeze: 1, bad: 2 }[prepAdvice(r, prepDays).status] : 0)
    const rank = (id: string) => (fav.ids.includes(id) ? 0 : fav.liked.includes(id) ? 1 : fav.disliked.includes(id) ? 3 : 2)
    return base
      .filter((r) => !needle || r.name.toLowerCase().includes(needle))
      .sort((a, b) => keeps(a) - keeps(b) || +used.includes(a.id) - +used.includes(b.id) || rank(a.id) - rank(b.id) || a.name.localeCompare(b.name))
  }, [all, q, fits, prepDays, used, fav.ids, fav.liked, fav.disliked])
  return (
    <div className="picker">
      <span className="kinds-label">What kind of food?</span>
      <ChipGroup label="What kind of food?" options={PROFILES} selected={kinds} onToggle={(id) => setKinds(toggle(kinds, id))} />
      <button type="button" className="primary big" disabled={!canPick} onClick={() => onRandom(kinds)}>
        <Icon name="shuffle" />
        Pick one for me
      </button>
      {!canPick && <p className="warn">No recipes match all of those. Clear one to see more.</p>}
      <span className="kinds-label">Or choose a recipe</span>
      <input type="search" placeholder="Search recipes" value={q} onChange={(e) => setQ(e.target.value)} />
      <label className="check-line">
        <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show all recipes, not just ones that
        fit
      </label>
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" className="picker-row" onClick={() => onPick(r.id, all ? [] : kinds)}>
              <strong>
                <RecipeMark id={r.id} />
                {r.name}
              </strong>
              <span className="muted">
                {round(r.nutrition.perServing.kcal)} kcal/serving · {r.prepMinutes + r.cookMinutes} min
                {used.includes(r.id) && ' · already this week'}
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
