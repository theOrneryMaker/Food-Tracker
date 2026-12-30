import { useEffect, useRef, useState, type RefObject } from 'react'
import { addRecipeFile, deleteFamilyRecipe, getRecipe, isFamilyRecipe, saveFamilyRecipe, starterRecipe } from '../lib/recipes'
import { parsePhotoFile, removePhoto, savePhotos } from '../lib/photos'
import { useSyncState } from '../lib/syncStatus'
import { isNativeApp } from '../lib/native'
import { loadFoods, type Food } from '../lib/import/foods'
import { draftFromPage, draftFromRecipe, emptyDraft, recipeFromDraft, type Draft } from '../lib/import/draft'
import { fetchRecipe, ImportError } from '../lib/import/fetch'
import { RecipeForm } from './RecipeForm'
import { Icon } from './Icon'

export type AddStart = { url?: string } | { editId: string }

/**
 * Adding a recipe from a web page link (or typing one in), and editing any recipe.
 * What's saved goes into the family's recipe list, which everyone shares.
 */
export default function AddRecipe({ start, onDone, unsaved, signIn }: { start: AddStart; onDone: (openId?: string) => void; unsaved: RefObject<boolean>; signIn: () => void }) {
  const [foods, setFoods] = useState<Food[] | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  // What the form held when it opened. A recipe read from a page counts as unsaved from the start.
  const blank = useRef('')
  const typed = useRef(false)
  const begin = (d: Draft, isNew = false) => {
    blank.current = isNew ? '' : JSON.stringify(d)
    setDraft(d)
  }
  useEffect(() => {
    unsaved.current = !!draft && (typed.current || JSON.stringify(draft) !== blank.current)
  }, [draft, unsaved])
  useEffect(
    () => () => {
      unsaved.current = false
    },
    [unsaved],
  )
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
      if (editing) begin(draftFromRecipe(editing, f))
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
      begin(draftFromPage(page, f), true)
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
          <p className="muted small-note">This is one of the starter recipes. Your changes replace it for the whole family, and you can put the original back later.</p>
        )}
        <div onInput={() => (typed.current = unsaved.current = true)}>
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
                  if (!isStarter) removePhoto(editId)
                  onDone(isStarter ? editId : undefined)
                }}
              >
                {isStarter
                  ? confirmDelete ? 'Tap again to put the original back' : 'Undo my changes (back to the original)'
                  : confirmDelete ? 'Tap again to delete it for the whole family' : 'Delete this recipe'}
              </button>
            ) : null
          }
        />
        </div>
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
      <div role="alert">{error && <p className="warn import-error">{error}</p>}</div>
      {!isNativeApp && sync.kind !== 'signed-in' ? (
        <div className="sign-in-first">
          {!error && <p className="muted flush">On the website, getting a recipe from a link needs family sharing.</p>}
          <button type="button" className="pill" onClick={signIn}>
            <Icon name="people" />
            Sign in to family sharing
          </button>
        </div>
      ) : (
        !error && (
          <p className="muted small-note">
            {isNativeApp
              ? 'Tip: in your browser, tap Share on a recipe page and pick Meal Planner to send it here.'
              : 'Tip: in the Android app you can also tap Share on a recipe page and pick Meal Planner.'}
          </p>
        )
      )}
      <h3>Other ways to add one</h3>
      <div className="other-ways">
      <button type="button" className="pill" disabled={!foods} onClick={() => foods && begin(emptyDraft())}>
        Type a recipe in yourself
      </button>
      <button type="button" className="pill" onClick={() => fileInput.current?.click()}>
        Load a recipe or photo file
      </button>
      </div>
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
          void file.text().then(async (text) => {
            const photos = parsePhotoFile(text)
            if (photos) {
              // Only for recipes this family has, so a stray file can't fill the database.
              const known = Object.fromEntries(Object.entries(photos).filter(([id]) => getRecipe(id)))
              const n = Object.keys(known).length
              if (!n) return setFileNote('That file’s photos don’t match any of your recipes.')
              setFileNote(`Adding ${n} photos…`)
              const kept = await savePhotos(known)
              const missed = Object.keys(photos).length - n
              return setFileNote(
                `Added photos to ${n} recipe${n === 1 ? '' : 's'}${missed ? ` (${missed} didn’t match a recipe)` : ''}.` +
                  (kept ? '' : ' This device is out of room, so they may be gone here once the app closes.') +
                  (sync.kind === 'signed-in' ? ' Keep the app open for a minute while they’re shared with the family.' : ''),
              )
            }
            const res = addRecipeFile(text)
            if ('error' in res) return setFileNote(res.error)
            const n = res.added + res.replaced
            setFileNote(
              `Added ${n} recipe${n === 1 ? '' : 's'} to the family recipes${res.replaced ? ` (${res.replaced} updated)` : ''}.` +
                (sync.kind === 'signed-in' ? ' They’re shared with the family too.' : ''),
            )
          })
        }}
      />
      <p className="muted small-note" role="status">{fileNote}</p>
    </div>
  )
}
