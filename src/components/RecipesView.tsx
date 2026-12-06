import { useMemo, useState } from 'react'
import { PROFILES, RECIPES, recipesUpdated } from '../lib/recipes'
import { PLANNABLE_MEALS } from '../types'
import { round } from '../lib/format'
import { ChipGroup, toggle } from './Chips'
import { RecipeMark, useFavorites } from '../lib/favorites'

const MEALS = PLANNABLE_MEALS.map((m) => ({ id: m, label: m[0].toUpperCase() + m.slice(1) }))

export function RecipesView({ openRecipe }: { openRecipe: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [meals, setMeals] = useState<string[]>([])
  const [profiles, setProfiles] = useState<string[]>([])
  const [favOnly, setFavOnly] = useState(false)
  const [outOnly, setOutOnly] = useState(false)
  const fav = useFavorites()
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return RECIPES.filter(
      (r) =>
        (!needle || r.name.toLowerCase().includes(needle) || r.ingredients.some((i) => i.name.toLowerCase().includes(needle))) &&
        (meals.length === 0 || meals.some((m) => r.mealTypes.includes(m as never))) &&
        profiles.every((p) => r.profiles.includes(p)) &&
        (!favOnly || fav.ids.includes(r.id)) &&
        (!outOnly || fav.disliked.includes(r.id)),
    ).sort((a, b) => a.name.localeCompare(b.name))
  }, [q, meals, profiles, favOnly, outOnly, fav.ids, fav.disliked])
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
        <button type="button" className={outOnly ? 'chip on' : 'chip'} aria-pressed={outOnly} onClick={() => setOutOnly(!outOnly)}>
          👎 Kept out{fav.disliked.length > 0 && ` (${fav.disliked.length})`}
        </button>
      </div>
      <ChipGroup label="Meal" options={MEALS} selected={meals} onToggle={(id) => setMeals(toggle(meals, id))} />
      <ChipGroup label="Profile" options={PROFILES} selected={profiles} onToggle={(id) => setProfiles(toggle(profiles, id))} />
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => openRecipe(r.id)}>
              <strong>
                <RecipeMark id={r.id} />
                {r.name}
              </strong>
              <span className="muted">
                {round(r.nutrition.perServing.kcal)} kcal/serving · serves {r.servings} · {r.prepMinutes + r.cookMinutes} min
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted empty-line">{favOnly && fav.ids.length === 0
            ? 'No favorites yet. Open a recipe and tap ♡ to add one.'
            : outOnly && fav.disliked.length === 0
              ? 'Nothing kept out. Open a recipe and tap 👎 to keep it out of the random rotation.'
              : 'No recipes match.'}</li>}
      </ul>
      <p className="muted small-note">Recipes updated {new Date(recipesUpdated() + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}. New ones arrive on their own when the app opens.</p>
    </>
  )
}
