import { useMemo, useState } from 'react'
import { PROFILES, RECIPES, isFamilyRecipe, recipesUpdated } from '../lib/recipes'
import { PLANNABLE_MEALS } from '../types'
import { round } from '../lib/format'
import { ChipGroup, toggle } from './Chips'
import { RecipeMark, useFavorites } from '../lib/favorites'
import { Band } from './Band'
import { Icon } from './Icon'
import { DishIcon, toneFor } from './DishIcon'

const MEALS = PLANNABLE_MEALS.map((m) => ({ id: m, label: m[0].toUpperCase() + m.slice(1) }))

export function RecipesView({ openRecipe, addRecipe }: { openRecipe: (id: string) => void; addRecipe: () => void }) {
  const [q, setQ] = useState('')
  const [meals, setMeals] = useState<string[]>([])
  const [profiles, setProfiles] = useState<string[]>([])
  const [favOnly, setFavOnly] = useState(false)
  const [likedOnly, setLikedOnly] = useState(false)
  const [outOnly, setOutOnly] = useState(false)
  const [familyOnly, setFamilyOnly] = useState(false)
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
  }, [q, meals, profiles, favOnly, likedOnly, outOnly, familyOnly, fav.ids, fav.liked, fav.disliked])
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
        <input className="band-search" type="search" placeholder="Search by name or ingredient" value={q} onChange={(e) => setQ(e.target.value)} />
      </Band>
      <div className="chips">
        <button type="button" className={favOnly ? 'chip on' : 'chip'} aria-pressed={favOnly} onClick={() => setFavOnly(!favOnly)}>
          <Icon name="heart" size={16} className={favOnly ? 'filled' : ''} />
          Favorites{fav.ids.length > 0 && ` (${fav.ids.length})`}
        </button>
        <button type="button" className={likedOnly ? 'chip on' : 'chip'} aria-pressed={likedOnly} onClick={() => setLikedOnly(!likedOnly)}>
          <Icon name="thumbup" size={16} />
          Liked{fav.liked.length > 0 && ` (${fav.liked.length})`}
        </button>
        <button type="button" className={outOnly ? 'chip on' : 'chip'} aria-pressed={outOnly} onClick={() => setOutOnly(!outOnly)}>
          <Icon name="thumbdown" size={16} />
          Kept out{fav.disliked.length > 0 && ` (${fav.disliked.length})`}
        </button>
        <button type="button" className={familyOnly ? 'chip on' : 'chip'} aria-pressed={familyOnly} onClick={() => setFamilyOnly(!familyOnly)}>
          <Icon name="home" size={16} />
          Family{familyCount > 0 && ` (${familyCount})`}
        </button>
      </div>
      <ChipGroup label="Meal" options={MEALS} selected={meals} onToggle={(id) => setMeals(toggle(meals, id))} />
      <ChipGroup label="Profile" options={PROFILES} selected={profiles} onToggle={(id) => setProfiles(toggle(profiles, id))} />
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
                  {round(r.nutrition.perServing.kcal)} kcal · serves {r.servings} · {r.prepMinutes + r.cookMinutes} min
                </span>
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted empty-line">{favOnly && fav.ids.length === 0
            ? 'No favorites yet. Open a recipe and tap the heart to add one.'
            : likedOnly && fav.liked.length === 0
            ? 'No liked recipes yet. Open a recipe and tap the thumbs-up once you have tried and enjoyed it.'
            : outOnly && fav.disliked.length === 0
              ? 'Nothing kept out. Open a recipe and tap the thumbs-down to keep it out of the random rotation.'
              : familyOnly && familyCount === 0
                ? 'No family recipes yet. Tap “Add a recipe from a link” above.'
                : 'No recipes match.'}</li>}
      </ul>
      <p className="muted small-note">Recipes updated {new Date(recipesUpdated() + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}. New ones arrive on their own when the app opens.</p>
    </>
  )
}
