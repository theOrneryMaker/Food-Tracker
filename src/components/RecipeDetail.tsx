import { useEffect, useRef, useState } from 'react'
import type { Macros, Recipe } from '../types'
import { NUTRITION_SOURCE, isFamilyRecipe, profileLabel, starterRecipe } from '../lib/recipes'
import { round, storageText } from '../lib/format'
import { useFavorites } from '../lib/favorites'
import { AddToPlan, type PlanAccess } from './AddToPlan'
import { Icon } from './Icon'
import { amountText, recipeText } from '../lib/share'
import { G_PER_OZ, formatWeight, useUnits } from '../lib/units'
import { UnitSwitch } from './UnitSwitch'
import { shareFile, shareText } from '../lib/native'
import { PrintOneRecipe } from './PrintSheets'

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
  const [units] = useUnits()
  const [portion, setPortion] = useState('')
  useEffect(() => setPortion(''), [units]) // 200 g must not turn into 200 oz
  const [servings, setServings] = useState(recipe.servings)
  const factor = servings / recipe.servings
  const scaled = servings !== recipe.servings
  const g = parseFloat(portion) * (units === 'imperial' ? G_PER_OZ : 1)
  const per100 = recipe.nutrition.per100g
  const time = recipe.prepMinutes + recipe.cookMinutes
  const { isDisliked } = useFavorites()
  // Share asks each time: the recipe as text, or its card as a PDF.
  const [choosing, setChoosing] = useState(false)
  const [makingPdf, setMakingPdf] = useState(false)
  const [shareNote, setShareNote] = useState('')
  const pdfBox = useRef<HTMLDivElement>(null)
  const shareAsText = async () => {
    setChoosing(false)
    setShareNote('')
    try {
      const how = await shareText(recipe.name, recipeText(recipe, servings, units))
      if (how === 'copied') setShareNote('Recipe copied. Paste it into a text or email.')
    } catch {
      setShareNote('Couldn’t share this recipe. Try again.')
    }
  }
  const shareAsPdf = () => {
    setChoosing(false)
    setShareNote('Making the PDF…')
    setMakingPdf(true)
  }
  // Once the card is drawn off screen, turn it into a PDF and share it.
  useEffect(() => {
    if (!makingPdf) return
    let cancelled = false
    void (async () => {
      try {
        const card = pdfBox.current?.querySelector<HTMLElement>('.print-recipe')
        if (!card) throw new Error('no card')
        const { cardToPdf } = await import('../lib/recipePdf')
        const blob = await cardToPdf(card)
        if (cancelled) return
        const name = `${recipe.name.replace(/[\\/:*?"<>|]+/g, '').trim() || 'Recipe'}.pdf`
        const how = await shareFile(recipe.name, new File([blob], name, { type: 'application/pdf' }))
        setShareNote(how === 'downloaded' ? 'PDF saved to your downloads.' : '')
      } catch {
        if (!cancelled) setShareNote('Couldn’t make the PDF. Try again.')
      } finally {
        if (!cancelled) setMakingPdf(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [makingPdf, recipe, servings])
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
          <MacroRow label="Per serving" m={recipe.nutrition.perServing} sub={`about ${formatWeight(recipe.servingWeightG, units)}`} />
          <MacroRow
            label={scaled ? `For ${servings} servings` : 'Whole recipe'}
            m={scale(recipe.nutrition.total, factor)}
            sub={`about ${formatWeight(recipe.totalWeightG * factor, units)}`}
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
            placeholder={units === 'imperial' ? 'ounces' : 'grams'}
            value={portion}
            onChange={(e) => setPortion(e.target.value)}
          />
          {units === 'imperial' ? 'oz' : 'g'}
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
      <UnitSwitch />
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
              {amountText(i, factor, units)}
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
        <button type="button" className={`chip${choosing ? ' on' : ''}`} aria-expanded={choosing} disabled={makingPdf} onClick={() => setChoosing((c) => !c)}>
          <Icon name="share" size={16} />
          Share
        </button>
        {onEdit && (
          <button type="button" className="chip edit-btn" onClick={onEdit}>
            Edit this recipe
          </button>
        )}
      </div>
      {choosing && (
        <div className="share-choice no-print" role="group" aria-label="Share as">
          <span className="muted">Share as</span>
          <button type="button" className="chip" onClick={() => void shareAsText()}>
            Text
          </button>
          <button type="button" className="chip" onClick={shareAsPdf}>
            PDF
          </button>
        </div>
      )}
      {shareNote && <p className="muted share-note" role="status">{shareNote}</p>}
      {makingPdf && (
        <div className="pdf-capture" ref={pdfBox} aria-hidden="true">
          <PrintOneRecipe recipe={recipe} servings={servings} />
        </div>
      )}
    </article>
  )
}
