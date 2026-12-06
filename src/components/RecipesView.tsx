import { useMemo, useState } from 'react'
import { PROFILES, RECIPES } from '../lib/recipes'
import { PLANNABLE_MEALS } from '../types'
import { round } from '../lib/format'
import { ChipGroup, toggle } from './Chips'
import { useFavorites } from '../lib/favorites'

const MEALS = PLANNABLE_MEALS.map((m) => ({ id: m, label: m[0].toUpperCase() + m.slice(1) }))

export function RecipesView({ openRecipe }: { openRecipe: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [meals, setMeals] = useState<string[]>([])
  const [profiles, setProfiles] = useState<string[]>([])
  const [favOnly, setFavOnly] = useState(false)
  const fav = useFavorites()
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return RECIPES.filter(
      (r) =>
        (!needle || r.name.toLowerCase().includes(needle) || r.ingredients.some((i) => i.name.toLowerCase().includes(needle))) &&
        (meals.length === 0 || meals.some((m) => r.mealTypes.includes(m as never))) &&
        profiles.every((p) => r.profiles.includes(p)) &&
        (!favOnly || fav.ids.includes(r.id)),
    ).sort((a, b) => a.name.localeCompare(b.name))
  }, [q, meals, profiles, favOnly, fav.ids])
  return (
    <>
      <div className="view-head">
        <h1>Recipes</h1>
        <span className="muted">{list.length} of {RECIPES.length}</span>
      </div>
      <input type="search" placeholder="Search by name or ingredient" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips">
        <button type="button" className={favOnly ? 'chip on' : 'chip'} aria-pressed={favOnly} onClick={() => setFavOnly(!favOnly)}>
          ♥ Favorites{fav.ids.length > 0 && ` (${fav.ids.length})`}
        </button>
      </div>
      <ChipGroup label="Meal" options={MEALS} selected={meals} onToggle={(id) => setMeals(toggle(meals, id))} />
      <ChipGroup label="Profile" options={PROFILES} selected={profiles} onToggle={(id) => setProfiles(toggle(profiles, id))} />
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => openRecipe(r.id)}>
              <strong>
                {fav.ids.includes(r.id) && <span className="fav-mark" aria-label="Favorite">♥ </span>}
                {r.name}
              </strong>
              <span className="muted">
                {round(r.nutrition.perServing.kcal)} kcal/serving · serves {r.servings} · {r.prepMinutes + r.cookMinutes} min
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted empty-line">{favOnly && fav.ids.length === 0 ? 'No favorites yet. Open a recipe and tap ♡ to add one.' : 'No recipes match.'}</li>}
      </ul>
    </>
  )
}
