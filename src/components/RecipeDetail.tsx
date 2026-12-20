import { useState } from 'react'
import type { Macros, Recipe } from '../types'
import { NUTRITION_SOURCE, isFamilyRecipe, profileLabel, starterRecipe } from '../lib/recipes'
import { formatAmount, round, storageText } from '../lib/format'
import { useFavorites } from '../lib/favorites'
import { AddToPlan, type PlanAccess } from './AddToPlan'
import { Icon } from './Icon'
import { recipeText } from '../lib/share'
import { shareText } from '../lib/native'

const ALLERGEN_LABELS: Record<string, string> = {
  tree_nut: 'tree nuts',
  peanut: 'peanuts',
  shellfish: 'shellfish',
  fish: 'fish',
  gluten: 'gluten',
  soy: 'soy',
  sesame: 'sesame',
  dairy: 'dairy',
  egg: 'egg',
}

function MacroRow({ label, m, sub }: { label: string; m: Macros; sub?: string }) {
  return (
    <tr>
      <th scope="row">
        {label}
        {sub && <small>{sub}</small>}
      </th>
      <td className="kcal">{round(m.kcal)}</td>
      <td>{round(m.protein)}</td>
      <td>{round(m.carbs)}</td>
      <td>{round(m.fat)}</td>
    </tr>
  )
}

const scale = (m: Macros, f: number): Macros => ({ kcal: m.kcal * f, protein: m.protein * f, carbs: m.carbs * f, fat: m.fat * f, fiber: m.fiber * f })

export function RecipeDetail({
  recipe,
  planAccess,
  onEdit,
  onPrint,
}: {
  recipe: Recipe
  planAccess?: PlanAccess
  onEdit?: () => void
  /** Print this recipe as one card, at the servings shown. */
  onPrint?: (servings: number) => void
}) {
  const [grams, setGrams] = useState('')
  const [servings, setServings] = useState(recipe.servings)
  const factor = servings / recipe.servings
  const scaled = servings !== recipe.servings
  const g = parseFloat(grams)
  const per100 = recipe.nutrition.per100g
  const time = recipe.prepMinutes + recipe.cookMinutes
  const { isDisliked } = useFavorites()
  const [shareNote, setShareNote] = useState('')
  const share = async () => {
    setShareNote('')
    try {
      const how = await shareText(recipe.name, recipeText(recipe, servings))
      if (how === 'copied') setShareNote('Recipe copied. Paste it into a text or email.')
    } catch {
      setShareNote('Couldn’t share this recipe. Try again.')
    }
  }
  return (
    <article className="recipe-detail">
      {isDisliked(recipe.id) && (
        <p className="kept-out">👎 Kept out of the random rotation. You can still pick it by hand. Tap 👎 again to put it back.</p>
      )}
      {recipe.description && <p className="lead">{recipe.description}</p>}
      {isFamilyRecipe(recipe.id) && (
        <p className="family-note">
          🏠 {starterRecipe(recipe.id) ? 'Starter recipe, changed by the family' : 'Family recipe'}
          {recipe.addedBy && ` · ${starterRecipe(recipe.id) ? 'changed' : 'added'} by ${recipe.addedBy}`}
          {recipe.sourceUrl && (
            <>
              {' · '}
              <a href={recipe.sourceUrl} target="_blank" rel="noreferrer">
                {recipe.source || 'original page'}
              </a>
            </>
          )}
        </p>
      )}
      <p className="meta">
        {recipe.cuisine} · {time} min ({recipe.prepMinutes} prep, {recipe.cookMinutes} cook) · serves {recipe.servings}
        {recipe.servingNote && ` (${recipe.servingNote})`}
      </p>
      <div className="tags">
        {recipe.profiles.map((p) => (
          <span key={p} className="tag">
            {profileLabel(p)}
          </span>
        ))}
      </div>
      {recipe.allergens.length > 0 && (
        <p className="allergens">Contains: {recipe.allergens.map((a) => ALLERGEN_LABELS[a] ?? a).join(', ')}</p>
      )}
      <p className="keeps">
        🥡 {storageText(recipe)}
        {recipe.storage.tip && <span className="muted"> {recipe.storage.tip}</span>}
      </p>
      {planAccess && <AddToPlan recipe={recipe} access={planAccess} />}

      <h3>Calories</h3>
      <table className="macros">
        <thead>
          <tr>
            <th />
            <th>kcal</th>
            <th>Protein g</th>
            <th>Carbs g</th>
            <th>Fat g</th>
          </tr>
        </thead>
        <tbody>
          <MacroRow label="Per serving" m={recipe.nutrition.perServing} sub={`about ${recipe.servingWeightG} g`} />
          <MacroRow
            label={scaled ? `For ${servings} servings` : 'Whole recipe'}
            m={scale(recipe.nutrition.total, factor)}
            sub={`about ${round(recipe.totalWeightG * factor)} g`}
          />
          <MacroRow label="Per 100 g" m={per100} />
        </tbody>
      </table>
      <label className="weigh">
        Weighed portion
        <span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            placeholder="grams"
            value={grams}
            onChange={(e) => setGrams(e.target.value)}
          />
          <output>{g > 0 ? `${round((per100.kcal * g) / 100)} kcal` : ''}</output>
        </span>
      </label>
      {!!recipe.uncounted && (
        <p className="warn">{recipe.uncounted} {recipe.uncounted === 1 ? 'ingredient isn’t' : 'ingredients aren’t'} counted in these calories. Tap Edit below to fix.</p>
      )}
      {recipe.weightIsEstimate && (
        <p className="fine">
          Weights are estimates. For accurate per-gram numbers, weigh the finished dish. Source: {NUTRITION_SOURCE.name}.
        </p>
      )}

      <div className="ingredients-head">
        <h3>Ingredients</h3>
        <div className="scaler">
          <span>Servings</span>
          <div className="stepper">
            <button type="button" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(Math.max(1, servings - 1))}>
              −
            </button>
            <output aria-label="Servings">{servings}</output>
            <button type="button" aria-label="More servings" disabled={servings >= 60} onClick={() => setServings(Math.min(60, servings + 1))}>
              +
            </button>
          </div>
        </div>
      </div>
      {scaled && (
        <p className="scaled-note">
          Scaled ×{round(factor, 2)} from {recipe.servings} servings. Steps still say the original amounts.{' '}
          <button type="button" className="link" onClick={() => setServings(recipe.servings)}>
            Reset
          </button>
        </p>
      )}
      <ul className="ingredients">
        {recipe.ingredients.map((i, idx) => (
          <li key={idx}>
            <span className="amt">
              {scaled && i.quantity > 0
                ? formatAmount(i.quantity * factor, i.unit)
                : i.displayQuantity
                  ? `${i.displayQuantity} ${i.unit === 'each' ? '' : i.unit}`
                  : formatAmount(i.quantity, i.unit)}
            </span>{' '}
            {i.name}
            {i.note && <span className="note">, {i.note}</span>}
            {i.optional && <span className="note"> (optional)</span>}
          </li>
        ))}
      </ul>

      <h3>Steps</h3>
      <ol className="steps">
        {recipe.steps.map((s, idx) => (
          <li key={idx}>{s}</li>
        ))}
      </ol>
      {recipe.notes && <p className="fine">Note: {recipe.notes}</p>}
      <div className="recipe-actions no-print">
        {onPrint && (
          <button type="button" className="chip" onClick={() => onPrint(servings)}>
            <Icon name="print" size={16} />
            Print
          </button>
        )}
        <button type="button" className="chip" onClick={() => void share()}>
          <Icon name="share" size={16} />
          Share
        </button>
        {onEdit && (
          <button type="button" className="chip" onClick={onEdit}>
            Edit this recipe
          </button>
        )}
      </div>
      {shareNote && <p className="muted share-note" role="status">{shareNote}</p>}
    </article>
  )
}
