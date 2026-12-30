import { useMemo, useState } from 'react'
import type { MealType } from '../types'
import { round } from '../lib/format'
import { draftTotals, lineFor, weigh, type Draft, type DraftLine } from '../lib/import/draft'
import { foodById, searchFoods, type Food } from '../lib/import/foods'
import { ChipGroup, toggle } from './Chips'
import { Icon } from './Icon'

const MEALS: { id: MealType; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
  { id: 'side', label: 'Side' },
  { id: 'condiment', label: 'Sauce or condiment' },
]

function NumberField({ label, value, onChange, min = 0 }: { label: string; value: number; onChange: (n: number) => void; min?: number }) {
  const [text, setText] = useState(String(value))
  return (
    <label className="form-num">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        step="any"
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          const n = parseFloat(e.target.value)
          if (Number.isFinite(n) && n >= min) onChange(n)
        }}
      />
    </label>
  )
}

function FoodSearch({ foods, start, onPick }: { foods: Food[]; start: string; onPick: (f: Food | null) => void }) {
  const [q, setQ] = useState(start)
  const found = useMemo(() => (q.trim().length >= 2 ? searchFoods(foods, q, 10) : []), [foods, q])
  return (
    <div className="food-search">
      <input type="search" autoFocus aria-label="Search foods" placeholder="Search foods (e.g. sour cream)" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul>
        {found.map(({ food }) => (
          <li key={food.id}>
            <button type="button" onClick={() => onPick(food)}>
              {food.name} <span className="muted">· {food.per100[0]} kcal per 100 g</span>
            </button>
          </li>
        ))}
        {q.trim().length >= 2 && !found.length && <li className="muted">No food by that name. Try a simpler word.</li>}
        <li>
          <button type="button" className="muted" onClick={() => onPick(null)}>
            Don’t count this one (0 kcal)
          </button>
        </li>
      </ul>
    </div>
  )
}

function LineRow({ line, foods, onChange, onRemove }: { line: DraftLine; foods: Food[]; onChange: (l: DraftLine) => void; onRemove: () => void }) {
  const [picking, setPicking] = useState(false)
  const [text, setText] = useState(line.text)
  const food = line.foodId ? foodById(foods, line.foodId) : undefined
  const kcal = food ? (food.per100[0] * line.grams) / 100 : 0
  return (
    <li className={line.check ? 'ing-row check' : 'ing-row'}>
      <div className="ing-line">
        <input
          aria-label="Ingredient"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => text.trim() !== line.text && onChange(lineFor(foods, text.trim()))}
        />
        <button type="button" className="icon-btn" aria-label={`Remove ${line.name}`} onClick={onRemove}>
          <Icon name="close" size={18} />
        </button>
      </div>
      <div className="ing-match">
        <button type="button" className="link" onClick={() => setPicking(!picking)}>
          {!food && line.quantity > 0 && <Icon name="alert" size={16} className="inline-icon" />}
          {food ? food.name : line.quantity > 0 ? 'Not counted: pick a food' : 'Not counted'}
        </button>
        {food && (
          <label className="ing-grams">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              aria-label={`Grams of ${line.name}`}
              value={line.grams || ''}
              placeholder="g"
              onChange={(e) => onChange({ ...line, grams: Math.max(0, parseFloat(e.target.value) || 0), check: false })}
            />
            g · {round(kcal)} kcal
          </label>
        )}
      </div>
      {line.check && food && <p className="warn">Check the grams: {line.grams ? 'this weight is a rough guess' : "we couldn't work out a weight for this amount"}.</p>}
      {picking && (
        <FoodSearch
          foods={foods}
          start={line.name}
          onPick={(f) => {
            onChange(weigh(line, f))
            setPicking(false)
          }}
        />
      )}
    </li>
  )
}

export function RecipeForm({
  draft,
  setDraft,
  foods,
  onSave,
  saveLabel,
  extra,
}: {
  draft: Draft
  setDraft: (d: Draft) => void
  foods: Food[]
  onSave: () => void
  saveLabel: string
  extra?: React.ReactNode
}) {
  const [newLines, setNewLines] = useState('')
  const [stepsText, setStepsText] = useState(draft.steps.join('\n\n'))
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v })
  const tot = draftTotals(draft, foods)
  const s = Math.max(1, draft.servings)
  const addLines = () => {
    const lines = newLines.split('\n').map((t) => t.trim()).filter(Boolean)
    if (lines.length) setDraft({ ...draft, lines: [...draft.lines, ...lines.map((t) => lineFor(foods, t))] })
    setNewLines('')
  }
  const toCheck = draft.lines.filter((l) => l.check).length
  return (
    <form
      className="recipe-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSave()
      }}
    >
      <label className="field-label" htmlFor="rf-name">Name</label>
      <input id="rf-name" className="text-in" required value={draft.name} onChange={(e) => set('name', e.target.value)} />
      <label className="field-label" htmlFor="rf-desc">Short description</label>
      <textarea id="rf-desc" rows={2} value={draft.description} onChange={(e) => set('description', e.target.value)} />

      <div className="form-nums">
        <NumberField label="Servings" min={1} value={draft.servings} onChange={(n) => set('servings', Math.round(n))} />
        <NumberField label="Prep min" value={draft.prepMinutes} onChange={(n) => set('prepMinutes', n)} />
        <NumberField label="Cook min" value={draft.cookMinutes} onChange={(n) => set('cookMinutes', n)} />
      </div>

      <span className="field-label">Meal</span>
      <ChipGroup label="Meal" options={MEALS} selected={draft.mealTypes} onToggle={(id) => set('mealTypes', toggle(draft.mealTypes, id as MealType))} />
      <label className="check-line">
        <input type="checkbox" checked={draft.kidFriendly} onChange={(e) => set('kidFriendly', e.target.checked)} /> Kid friendly
      </label>

      <span className="field-label">Ingredients</span>
      <p className="muted small-note">
        Each line is matched to a food for calories. Tap the food to change it, or fix the grams.
      </p>
      <ul className="ing-rows">
        {draft.lines.map((l, i) => (
          <LineRow
            key={`${i}:${l.text}`}
            line={l}
            foods={foods}
            onChange={(nl) => set('lines', draft.lines.map((x, j) => (j === i ? nl : x)))}
            onRemove={() => set('lines', draft.lines.filter((_, j) => j !== i))}
          />
        ))}
      </ul>
      <textarea aria-label="Add ingredients, one per line" rows={draft.lines.length ? 2 : 6} placeholder={'Add ingredients, one per line:\n2 cups flour\n1 tsp salt'} value={newLines} onChange={(e) => setNewLines(e.target.value)} />
      <button type="button" className="chip" disabled={!newLines.trim()} onClick={addLines}>
        + Add {newLines.split('\n').filter((t) => t.trim()).length > 1 ? 'these lines' : 'ingredient'}
      </button>

      <div className="form-totals card">
        <strong>{round(tot.kcal / s)} kcal per serving</strong>
        <span className="muted">
          {' '}· protein {round(tot.protein / s)} g · carbs {round(tot.carbs / s)} g · fat {round(tot.fat / s)} g · whole recipe {round(tot.kcal)} kcal
        </span>
        {tot.uncounted > 0 && <p className="warn">{tot.uncounted} {tot.uncounted === 1 ? 'line isn’t' : 'lines aren’t'} counted yet.</p>}
        {toCheck > 0 && <p className="warn">{toCheck} {toCheck === 1 ? 'line needs' : 'lines need'} a look (outlined in orange).</p>}
      </div>

      <label className="field-label" htmlFor="rf-steps">Steps (a blank line between steps)</label>
      <textarea
        id="rf-steps"
        rows={8}
        value={stepsText}
        onChange={(e) => {
          setStepsText(e.target.value)
          set('steps', e.target.value.split(/\n\s*\n|\n(?=\d+[.)]\s)/).map((x) => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean))
        }}
      />

      <div className="form-nums">
        <NumberField label="Keeps (days in fridge)" value={draft.fridgeDays} onChange={(n) => set('fridgeDays', n)} />
        <label className="check-line">
          <input type="checkbox" checked={draft.freezes} onChange={(e) => set('freezes', e.target.checked)} /> Freezes well
        </label>
      </div>
      <label className="field-label" htmlFor="rf-cuisine">Cuisine</label>
      <input id="rf-cuisine" className="text-in" placeholder="e.g. Mexican" value={draft.cuisine} onChange={(e) => set('cuisine', e.target.value)} />
      <label className="field-label" htmlFor="rf-notes">Notes</label>
      <textarea id="rf-notes" rows={2} placeholder="e.g. Kids loved it. Use half the chili." value={draft.notes} onChange={(e) => set('notes', e.target.value)} />

      <button type="submit" className="primary big" disabled={!draft.name.trim() || !draft.lines.length}>
        {saveLabel}
      </button>
      {extra}
    </form>
  )
}
