import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Theme, UsualServings, WeekPlan } from './types'
import { useNotices } from './lib/undo'
import { readPlan, usualFrom, type OldSettings } from './lib/planner'
import { getRecipe, refreshRecipes, useRecipesRevision } from './lib/recipes'
import { usePersistentState } from './lib/storage'
import { PlanView } from './components/PlanView'
import { RecipesView } from './components/RecipesView'
import { RecipeDetail, type PlannedFor } from './components/RecipeDetail'
import { Sheet } from './components/Sheet'
import { DislikeButton, FavoriteButton, LikeButton } from './lib/favorites'
import { printPage, onSharedText } from './lib/native'
import { findUrl } from './lib/import/page'
import type { AddStart } from './components/AddRecipe'
import { BackupView } from './components/BackupView'
import { SharingView } from './components/SharingView'
import { Discard } from './components/Discard'
import { useSyncState } from './lib/syncStatus'
import { EatOutView } from './roulette/EatOut'
import { PrintMenu, PrintOneRecipe, PrintRecipes, type PrintInk, type PrintMode } from './components/PrintSheets'
import { AppMark, Icon, type IconName } from './components/Icon'
import { BandContext } from './components/Band'

// The add/edit recipe screen and its food list load only when opened.
const AddRecipe = lazy(() => import('./components/AddRecipe'))

type Tab = 'plan' | 'recipes' | 'eatout'
const THEMES: Record<Theme, { next: Theme; icon: IconName; label: string }> = {
  light: { next: 'dark', icon: 'sun', label: 'Light' },
  dark: { next: 'auto', icon: 'moon', label: 'Dark' },
  auto: { next: 'light', icon: 'auto', label: 'Auto' },
}

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'plan', label: 'Plan', icon: 'plan' },
  { id: 'recipes', label: 'Recipes', icon: 'recipes' },
  { id: 'eatout', label: 'Eat Out', icon: 'eatout' },
]
const isTab = (t: unknown): t is Tab => TABS.some((x) => x.id === t)

/** The old Restaurant Roulette address (and ?tab=eatout) opens straight to Eat Out. */
function tabFromAddress(): Tab | null {
  const q = new URLSearchParams(location.search).get('tab')
  if (!isTab(q)) return null
  history.replaceState(null, '', location.pathname + location.hash)
  return q
}
const START_TAB = tabFromAddress()

/**
 * Safari, and every browser on iPhone and iPad (they all run Safari's engine), prints in
 * portrait whatever the page asks for. https://bugs.webkit.org/show_bug.cgi?id=63575
 */
function ignoresPageOrientation(): boolean {
  const ua = navigator.userAgent
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const safari = /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Firefox/.test(ua)
  return iOS || safari
}

export default function App() {
  const [savedTab, setTab] = usePersistentState<Tab>('tab', () => 'plan')
  useEffect(() => {
    if (START_TAB) setTab(START_TAB)
  }, [setTab])
  const tab: Tab = isTab(savedTab) ? savedTab : 'plan' // older versions also had a Groceries tab
  const [oldSettings] = usePersistentState<OldSettings | null>('plan-settings', () => null)
  const [savedUsual, setUsual] = usePersistentState<UsualServings | null>('usual-servings', () => null)
  const [savedPlan, setPlan] = usePersistentState<WeekPlan | null>('plan', () => null)
  const usual = useMemo(() => savedUsual ?? usualFrom(oldSettings), [savedUsual, oldSettings])
  const plan = useMemo(() => readPlan(savedPlan), [savedPlan])
  const { show, clear } = useNotices()
  // The last bigger change to the week can be undone until the week changes again, here or on another phone.
  const undoable = useRef<WeekPlan | null>(null)
  const changePlan = useCallback(
    (next: WeekPlan, undoText?: string, alsoUndo?: () => void) => {
      const before = savedPlan
      setPlan(next)
      if (!undoText) return
      undoable.current = next
      show(undoText, () => {
        undoable.current = null
        setPlan(before)
        alsoUndo?.()
      })
    },
    [savedPlan, setPlan, show],
  )
  useEffect(() => {
    if (!undoable.current || undoable.current === savedPlan) return
    undoable.current = null
    clear()
  }, [savedPlan, clear])
  const [theme, setTheme] = usePersistentState<Theme>('theme', () => 'light')
  // 'one': a single recipe card, printed from the open recipe.
  const [printMode, setPrintMode] = useState<PrintMode | 'one' | null>(null)
  const [printOne, setPrintOne] = useState<{ id: string; servings: number } | null>(null)
  const [printCards, setPrintCards] = useState<string[] | undefined>(undefined)
  const [printInk, setPrintInk] = usePersistentState<PrintInk>('print-ink', () => 'color')
  const [printed, setPrinted] = usePersistentState<string[]>('printed-cards', () => [])
  const print = (mode: PrintMode, cards?: string[]) => {
    setPrintCards(cards)
    setPrintMode(mode)
  }
  const [openRecipe, setOpenRecipe] = useState<{ id: string; planned?: PlannedFor } | null>(null)
  const recipeId = openRecipe?.id ?? null
  const setRecipeId = useCallback((id: string | null, planned?: PlannedFor) => setOpenRecipe(id ? { id, planned } : null), [])
  const [backupOpen, setBackupOpen] = useState(false)
  const [bandEl, setBandEl] = useState<HTMLElement | null>(null)
  const [addStart, setAddStart] = useState<AddStart | null>(null)
  // The editor opens over the recipe, so closing it shows the recipe again. Unsaved typing is asked about first.
  const unsaved = useRef(false)
  const [askDiscard, setAskDiscard] = useState(false)
  const closeAdd = useCallback(() => {
    unsaved.current = false
    setAskDiscard(false)
    setAddStart(null)
  }, [])
  const tryCloseAdd = useCallback(() => (unsaved.current ? setAskDiscard(true) : closeAdd()), [closeAdd])
  const syncState = useSyncState()
  const closeBackup = useCallback(() => setBackupOpen(false), [])
  const recipe = getRecipe(recipeId)
  useRecipesRevision() // show new and edited recipes as they arrive

  // Check the website for newer recipes when the app opens or comes back to the screen.
  useEffect(() => {
    void refreshRecipes()
    const onShow = () => document.visibilityState === 'visible' && void refreshRecipes()
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  // A recipe link shared to the app (Android Share menu): open it in Add a recipe.
  useEffect(
    () =>
      onSharedText((text) => {
        const url = findUrl(text)
        if (!url) return
        // Never replace a recipe someone is in the middle of typing.
        if (unsaved.current) return show('Finish or close the recipe you’re working on, then share the link again.')
        setRecipeId(null)
        setTab('recipes')
        setAddStart({ url })
      }),
    [setTab, setRecipeId, show],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#16432c' : '#1f7a4d')
  }, [theme])

  // Printing the menu or recipes: render that sheet, print, then go back.
  useEffect(() => {
    if (!printMode) return
    document.body.dataset.print = printMode === 'one' ? 'recipes' : printMode
    // The week sheet prints sideways: calendar on the left half, shopping list on the right.
    const page = document.createElement('style')
    page.textContent = printMode === 'menu' ? '@page { size: letter landscape; margin: 0.35in; }' : ''
    document.head.append(page)
    if (printMode === 'menu' && ignoresPageOrientation()) document.body.dataset.turnPage = ''
    // Wait for the sheet's fonts (the script title) before opening the print dialog.
    let cancelled = false
    const name = printMode === 'menu' ? 'Weekly Meals' : printMode === 'one' ? (getRecipe(printOne?.id ?? null)?.name ?? 'Recipe') : 'Recipes'
    const t = setTimeout(
      () =>
        void document.fonts.ready
          .then(async () => {
            if (cancelled) return
            await printPage(name)
            if (printMode !== 'recipes' || !printCards) return
            const ids = printCards.map((k) => k.split(':')[0]).filter((id) => !printed.includes(id))
            if (!ids.length) return
            setPrinted((was) => [...new Set([...was, ...ids])])
            show(`Marked ${ids.length} ${ids.length === 1 ? 'card' : 'cards'} as printed`, () => setPrinted((was) => was.filter((id) => !ids.includes(id))))
          })
          .catch(() => show('Couldn’t open printing. Try again.'))
          .finally(() => !cancelled && setPrintMode(null)),
      50,
    )
    return () => {
      cancelled = true
      clearTimeout(t)
      delete document.body.dataset.print
      page.remove()
      delete document.body.dataset.turnPage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- printOne is set together with printMode
  }, [printMode])

  return (
    <>
    <div className="app">
      <header className="band no-print">
        <div className="app-bar">
          <AppMark size={36} />
          <span className="app-name">Meal Planner</span>
          <span className="bar-buttons">
            <button type="button" className="band-btn" aria-label={`Theme: ${THEMES[theme].label}. Tap to change.`} title={`Theme: ${THEMES[theme].label}`} onClick={() => setTheme(THEMES[theme].next)}>
              <Icon name={THEMES[theme].icon} />
            </button>
            <button
              type="button"
              className="band-btn"
              aria-label={syncState.kind === 'signed-in' ? (syncState.online ? 'Family sharing: on' : 'Family sharing: offline') : 'Family sharing and backup'}
              title="Family sharing"
              onClick={() => setBackupOpen(true)}
            >
              <Icon name={syncState.kind === 'signed-in' ? (syncState.online ? 'cloud' : 'alert') : 'people'} />
            </button>
          </span>
        </div>
        <div className="band-slot" ref={setBandEl} />
      </header>
      <BandContext.Provider value={bandEl}>
      <div className="app-body">
      <main>
        {tab === 'plan' && (
          <PlanView usual={usual} setUsual={setUsual} plan={plan} change={changePlan} openRecipe={setRecipeId} print={print} ink={printInk} setInk={setPrintInk} printed={printed} setPrinted={setPrinted} />
        )}
        {tab === 'recipes' && <RecipesView openRecipe={setRecipeId} addRecipe={() => setAddStart({})} />}
        {tab === 'eatout' && <EatOutView />}
      </main>
      </div>
      </BandContext.Provider>
      <nav className="tabs no-print" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => (clear(), setTab(t.id))}>
            <span className="tab-pill">
              <Icon name={t.icon} size={24} />
            </span>
            {t.label}
          </button>
        ))}
      </nav>
      {backupOpen && (
        <Sheet title="Family sharing and backup" onClose={closeBackup}>
          <h3 className="flush">Family sharing</h3>
          <SharingView />
          <BackupView />
        </Sheet>
      )}
      {recipe && (
        <Sheet title={recipe.name} onClose={() => setRecipeId(null)} action={
            <span className="sheet-actions">
              <DislikeButton id={recipe.id} name={recipe.name} />
              <LikeButton id={recipe.id} name={recipe.name} />
              <FavoriteButton id={recipe.id} name={recipe.name} />
            </span>
          }>
          <RecipeDetail
            key={`${recipe.id}:${recipe.servings}:${openRecipe?.planned?.makes ?? ''}`}
            recipe={recipe}
            planned={openRecipe?.planned}
            planAccess={{
              plan,
              setPlan: changePlan,
              usual,
              showPlan: () => {
                setRecipeId(null)
                setTab('plan')
              },
            }}
            onEdit={() => setAddStart({ editId: recipe.id })}
            onPrint={(servings) => {
              setPrintOne({ id: recipe.id, servings })
              setPrintMode('one')
            }}
          />
        </Sheet>
      )}
      {addStart && (
        <Sheet title={'editId' in addStart ? `Edit: ${getRecipe(addStart.editId)?.name ?? 'recipe'}` : 'Add a recipe'} onClose={tryCloseAdd}>
          <Suspense fallback={<p className="muted">Loading…</p>}>
            <AddRecipe
              start={addStart}
              unsaved={unsaved}
              signIn={() => setBackupOpen(true)}
              onDone={(id) => {
                closeAdd()
                if (id !== recipeId) setRecipeId(id ?? null)
              }}
            />
          </Suspense>
        </Sheet>
      )}
      {addStart && askDiscard && (
        <Discard
          what={'editId' in addStart ? 'Your changes to this recipe haven’t been saved.' : 'This recipe hasn’t been saved.'}
          onKeep={() => setAskDiscard(false)}
          onDiscard={closeAdd}
        />
      )}
    </div>
    {plan && printMode === 'menu' && <PrintMenu plan={plan} ink={printInk} />}
    {plan && printMode === 'recipes' && <PrintRecipes plan={plan} ink={printInk} only={printCards} />}
    {printMode === 'one' && printOne && getRecipe(printOne.id) && (
      <PrintOneRecipe recipe={getRecipe(printOne.id)!} servings={printOne.servings} ink={printInk} />
    )}
    </>
  )
}
