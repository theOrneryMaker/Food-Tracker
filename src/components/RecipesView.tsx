import { useMemo, useState } from 'react'
import { BottomSheet } from './BottomSheet'
import { PROFILES, RECIPES, isFamilyRecipe, recipesUpdated, useRecipesRevision } from '../lib/recipes'
import { RECIPE_MEALS } from '../types'
import { whole } from '../lib/format'
import { ChipGroup, toggle } from './Chips'
import { RecipeMark, useFavorites } from '../lib/favorites'
import { Band } from './Band'
import { Icon } from './Icon'
import { DishIcon, toneFor } from './DishIcon'

interface Filters {
  q: string
  meals: string[]
  profiles: string[]
  marks: string[]
}
const NONE: Filters = { q: '', meals: [], profiles: [], marks: [] }
/** Kept while the app is open, so a look at another tab doesn't lose a search. */
let last: Filters = NONE

const QUICK_MEALS = ['breakfast', 'lunch', 'dinner']
const MEALS = RECIPE_MEALS.map((m) => ({ id: m, label: m[0].toUpperCase() + m.slice(1) }))

export function RecipesView({ openRecipe, addRecipe }: { openRecipe: (id: string) => void; addRecipe: () => void }) {
  const [filters, setFilters] = useState(last)
  const set = (patch: Partial<Filters>) => {
    last = { ...filters, ...patch }
    setFilters(last)
  }
  const { q, meals, profiles, marks } = filters
  const [choosing, setChoosing] = useState(false)
  const favOnly = marks.includes('favorite')
  const likedOnly = marks.includes('liked')
  const outOnly = marks.includes('out')
  const familyOnly = marks.includes('family')
  const count = meals.length + profiles.length + marks.length
  const revision = useRecipesRevision()
  const familyCount = RECIPES.filter((r) => isFamilyRecipe(r.id)).length
  const fav = useFavorites()
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return RECIPES.filter(
      (r) =>
        (!needle || r.name.toLowerCase().includes(needle) || r.ingredients.some((i) => i.name.toLowerCase().includes(needle))) &&
        (meals.length === 0 || meals.some((m) => r.mealTypes.includes(m as never))) &&
        profiles.every((p) => r.profiles.includes(p)) &&
        (!favOnly || fav.ids.includes(r.id)) &&
        (!likedOnly || fav.liked.includes(r.id)) &&
        (!outOnly || fav.disliked.includes(r.id)) &&
        (!familyOnly || isFamilyRecipe(r.id)),
    ).sort((a, b) => a.name.localeCompare(b.name))
  }, [q, meals, profiles, favOnly, likedOnly, outOnly, familyOnly, fav.ids, fav.liked, fav.disliked, revision])
  const markOptions: { id: string; label: string }[] = [
    { id: 'favorite', label: `Favorites (${fav.ids.length})` },
    { id: 'liked', label: `Liked (${fav.liked.length})` },
    { id: 'out', label: `Kept out (${fav.disliked.length})` },
    { id: 'family', label: `Family (${familyCount})` },
  ]
  return (
    <>
      <Band>
        <div className="band-head">
          <div>
            <h1>Recipes</h1>
            <p>
              {list.length === RECIPES.length ? `${RECIPES.length} recipes` : `${list.length} of ${RECIPES.length} recipes`}
            </p>
          </div>
          <button type="button" className="band-pill" onClick={addRecipe}>
            <Icon name="plus" size={18} />
            Add
          </button>
        </div>
        <input className="band-search" type="search" aria-label="Search recipes" placeholder="Search by name or ingredient" value={q} onChange={(e) => set({ q: e.target.value })} />
      </Band>
      <div className="chip-row" role="group" aria-label="Filter recipes">
        <button type="button" className={count ? 'chip on' : 'chip'} aria-haspopup="dialog" onClick={() => setChoosing(true)}>
          <Icon name="filter" size={18} />
          Filters{count > 0 && ` (${count})`}
        </button>
        {count > 0 && (
          <button type="button" className="chip" onClick={() => set({ ...NONE, q })}>
            <Icon name="close" size={16} />
            Clear
          </button>
        )}
        <button type="button" className={favOnly ? 'chip on' : 'chip'} aria-pressed={favOnly} onClick={() => set({ marks: toggle(marks, 'favorite') })}>
          <Icon name="heart" size={16} className={favOnly ? 'filled' : ''} />
          Favorites
        </button>
        {MEALS.filter((m) => QUICK_MEALS.includes(m.id)).map((m) => (
          <button key={m.id} type="button" className={meals.includes(m.id) ? 'chip on' : 'chip'} aria-pressed={meals.includes(m.id)} onClick={() => set({ meals: toggle(meals, m.id) })}>
            {m.label}
          </button>
        ))}
      </div>
      {choosing && (
        <BottomSheet title="Filter recipes" onClose={() => setChoosing(false)}>
          <h3 className="flush">Your marks</h3>
          <ChipGroup label="Your marks" options={markOptions} selected={marks} onToggle={(id) => set({ marks: toggle(marks, id) })} />
          <h3 className="flush">Meal</h3>
          <ChipGroup label="Meal" options={MEALS} selected={meals} onToggle={(id) => set({ meals: toggle(meals, id) })} />
          <h3 className="flush">Kind of food</h3>
          <ChipGroup label="Kind of food" options={PROFILES} selected={profiles} onToggle={(id) => set({ profiles: toggle(profiles, id) })} />
          <div className="sheet-foot">
            <button type="button" className="pill" disabled={!count} onClick={() => set({ ...NONE, q })}>
              Clear all
            </button>
            <button type="button" className="primary" onClick={() => setChoosing(false)}>
              {list.length === 0 ? 'No recipes match' : `Show ${list.length} ${list.length === 1 ? 'recipe' : 'recipes'}`}
            </button>
          </div>
        </BottomSheet>
      )}
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => openRecipe(r.id)}>
              <DishIcon recipe={r} tone={toneFor(r.mealTypes.includes('dinner') ? 'dinner' : (r.mealTypes[0] ?? ''))} />
              <span className="recipe-text">
                <strong>
                  <RecipeMark id={r.id} />
                  {r.name}
                  {isFamilyRecipe(r.id) && <Icon name="home" size={14} className="family-mark" label="Family recipe" />}
                </strong>
                <span className="muted">
                  {whole(r.nutrition.perServing.kcal)} kcal · serves {r.servings} · {r.prepMinutes + r.cookMinutes} min
                </span>
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && (
          <li className="no-match">
            <p className="muted flush">
              {favOnly && fav.ids.length === 0
                ? 'No favorites yet. Open a recipe and tap the heart to add one.'
                : likedOnly && fav.liked.length === 0
                  ? 'No liked recipes yet. Open a recipe and tap the thumbs-up once you have tried and enjoyed it.'
                  : outOnly && fav.disliked.length === 0
                    ? 'Nothing kept out. Open a recipe and tap the thumbs-down to keep it out of random picks.'
                    : familyOnly && familyCount === 0
                      ? 'No family recipes yet. Tap Add above to bring one in.'
                      : 'No recipes match.'}
            </p>
            <button type="button" className="pill" onClick={() => set(NONE)}>
              {count ? 'Clear search and filters' : 'Clear search'}
            </button>
          </li>
        )}
      </ul>
      <p className="muted small-note">Recipes updated {new Date(recipesUpdated() + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}. New ones arrive on their own when the app opens.</p>
    </>
  )
}
