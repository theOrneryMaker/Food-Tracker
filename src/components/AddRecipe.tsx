import { useEffect, useRef, useState } from 'react'
import { addRecipeFile, deleteFamilyRecipe, getRecipe, isFamilyRecipe, saveFamilyRecipe, starterRecipe } from '../lib/recipes'
import { useSyncState } from '../lib/syncStatus'
import { isNativeApp } from '../lib/native'
import { loadFoods, type Food } from '../lib/import/foods'
import { draftFromPage, draftFromRecipe, emptyDraft, recipeFromDraft, type Draft } from '../lib/import/draft'
import { fetchRecipe, ImportError } from '../lib/import/fetch'
import { RecipeForm } from './RecipeForm'

export type AddStart = { url?: string } | { editId: string }

/**
 * Adding a recipe from a web page link (or typing one in), and editing any recipe.
 * What's saved goes into the family's recipe list, which both phones share.
 */
export default function AddRecipe({ start, onDone }: { start: AddStart; onDone: (openId?: string) => void }) {
  const [foods, setFoods] = useState<Food[] | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [url, setUrl] = useState('url' in start ? (start.url ?? '') : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [fileNote, setFileNote] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const sync = useSyncState()
  const editId = 'editId' in start ? start.editId : null
  const editing = editId ? getRecipe(editId) : undefined
  const autoStarted = useRef(false)

  useEffect(() => {
    void loadFoods().then((f) => {
      setFoods(f)
      if (editing) setDraft(draftFromRecipe(editing, f))
    })
    // Only on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getIt = async (link = url) => {
    if (!link.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      const [page, f] = await Promise.all([fetchRecipe(link), loadFoods()])
      setDraft(draftFromPage(page, f))
    } catch (e) {
      setError(e instanceof ImportError ? e.message : 'Something went wrong reading that page. Try again, or type the recipe in.')
    } finally {
      setBusy(false)
    }
  }

  // Opened from a shared link: read it straight away.
  useEffect(() => {
    if (foods && 'url' in start && start.url && !autoStarted.current) {
      autoStarted.current = true
      void getIt(start.url)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foods])

  if (draft && foods) {
    const by = sync.kind === 'signed-in' ? sync.email.split('@')[0] : 'this phone'
    const isStarter = !!(editId && starterRecipe(editId))
    const save = () => {
      const r = recipeFromDraft(draft, foods, by, editing)
      saveFamilyRecipe(r)
      onDone(r.id)
    }
    return (
      <>
        {draft.sourceUrl && (
          <p className="muted small-note">
            From <a href={draft.sourceUrl} target="_blank" rel="noreferrer">{draft.site || draft.sourceUrl}</a>. Check it over, then save.
          </p>
        )}
        {isStarter && !isFamilyRecipe(editId!) && (
          <p className="muted small-note">This is one of the starter recipes. Your changes replace it on both phones, and you can put the original back later.</p>
        )}
        <RecipeForm
          draft={draft}
          setDraft={setDraft}
          foods={foods}
          onSave={save}
          saveLabel={editing ? 'Save changes' : 'Save to family recipes'}
          extra={
            editId && isFamilyRecipe(editId) ? (
              <button
                type="button"
                className={confirmDelete ? 'danger-btn on' : 'danger-btn'}
                onClick={() => {
                  if (!confirmDelete) return setConfirmDelete(true)
                  deleteFamilyRecipe(editId)
                  onDone(isStarter ? editId : undefined)
                }}
              >
                {isStarter
                  ? confirmDelete ? 'Tap again to put the original back' : 'Undo my changes (back to the original)'
                  : confirmDelete ? 'Tap again to delete it from both phones' : 'Delete this recipe'}
              </button>
            ) : null
          }
        />
      </>
    )
  }

  if (editId) return <p className="muted">Loading…</p>

  return (
    <div className="add-recipe">
      <p>Paste a recipe page’s link. The app reads the recipe card on the page and works out the calories, then you check it over before saving.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void getIt()
        }}
      >
        <input type="url" className="text-in" inputMode="url" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Recipe link" />
        <button type="submit" className="primary big" disabled={!url.trim() || busy}>
          {busy ? 'Reading the page…' : 'Get the recipe'}
        </button>
      </form>
      {error && <p className="warn import-error">{error}</p>}
      {!error && <p className="muted small-note">
        {isNativeApp
          ? 'Tip: in your browser, tap Share on a recipe page and pick Meal Planner to send it here.'
          : sync.kind === 'signed-in'
            ? 'Tip: in the Android app you can also tap Share on a recipe page and pick Meal Planner.'
            : 'On the website, importing needs family sharing: tap 👥 Share at the top and sign in first.'}
      </p>}
      <button type="button" className="link" disabled={!foods} onClick={() => foods && setDraft(emptyDraft())}>
        Or type a recipe in yourself
      </button>
      <button type="button" className="link" onClick={() => fileInput.current?.click()}>
        Or load a recipe file
      </button>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label="Recipe file"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          void file.text().then((text) => {
            const res = addRecipeFile(text)
            if ('error' in res) return setFileNote(res.error)
            const n = res.added + res.replaced
            setFileNote(
              `Added ${n} recipe${n === 1 ? '' : 's'} to the family recipes${res.replaced ? ` (${res.replaced} updated)` : ''}.` +
                (sync.kind === 'signed-in' ? ' They’re shared with the other phone too.' : ''),
            )
          })
        }}
      />
      {fileNote && <p className="muted small-note">{fileNote}</p>}
    </div>
  )
}
