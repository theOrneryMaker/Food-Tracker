import { useCallback, useEffect, useState } from 'react'
import type { PlanSettings, Theme, WeekPlan } from './types'
import { defaultSettings } from './lib/planner'
import { getRecipe, refreshRecipes, useRecipesRevision } from './lib/recipes'
import { usePersistentState } from './lib/storage'
import { PlanView } from './components/PlanView'
import { RecipesView } from './components/RecipesView'
import { RecipeDetail } from './components/RecipeDetail'
import { Sheet } from './components/Sheet'
import { DislikeButton, FavoriteButton } from './lib/favorites'
import { printPage } from './lib/native'
import { BackupView } from './components/BackupView'
import { SharingView } from './components/SharingView'
import { useSyncState } from './lib/syncStatus'
import { EatOutView } from './roulette/EatOut'
import { PrintMenu, PrintRecipes, type PrintMode, type PrintPalette } from './components/PrintSheets'

type Tab = 'plan' | 'recipes' | 'eatout'
const THEMES: Record<Theme, { next: Theme; icon: string; label: string }> = {
  light: { next: 'dark', icon: '☀️', label: 'Light' },
  dark: { next: 'auto', icon: '🌙', label: 'Dark' },
  auto: { next: 'light', icon: '🌗', label: 'Auto' },
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'plan', label: 'Plan', icon: '📅' },
  { id: 'recipes', label: 'Recipes', icon: '📖' },
  { id: 'eatout', label: 'Eat Out', icon: '🎲' },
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
  const [settings, setSettings] = usePersistentState<PlanSettings>('plan-settings', defaultSettings)
  const [plan, setPlan] = usePersistentState<WeekPlan | null>('plan', () => null)
  const [theme, setTheme] = usePersistentState<Theme>('theme', () => 'light')
  const [printMode, setPrintMode] = useState<PrintMode | null>(null)
  const [printPalette, setPrintPalette] = usePersistentState<PrintPalette>('print-palette', () => 'pastel')
  const [recipeId, setRecipeId] = useState<string | null>(null)
  const [backupOpen, setBackupOpen] = useState(false)
  const syncState = useSyncState()
  const closeBackup = useCallback(() => setBackupOpen(false), [])
  const recipe = getRecipe(recipeId)
  const recipesRevision = useRecipesRevision()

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

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#2a2c30' : '#2f7d4f')
  }, [theme])

  // Printing the menu or recipes: render that sheet, print, then go back.
  useEffect(() => {
    if (!printMode) return
    document.body.dataset.print = printMode
    // The week sheet prints sideways: calendar on the left half, shopping list on the right.
    const page = document.createElement('style')
    page.textContent = printMode === 'menu' ? '@page { size: letter landscape; margin: 0.35in; }' : ''
    document.head.append(page)
    if (printMode === 'menu' && ignoresPageOrientation()) document.body.dataset.turnPage = ''
    // Wait for the sheet's fonts (the script title) before opening the print dialog.
    let cancelled = false
    const name = printMode === 'menu' ? 'Weekly Meals' : 'Recipes'
    const t = setTimeout(
      () =>
        void document.fonts.ready
          .then(() => (cancelled ? undefined : printPage(name)))
          .catch(() => {})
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
  }, [printMode])

  return (
    <>
    <div className="app">
      <header className="app-bar no-print">
        <span className="app-name">{tab === 'eatout' ? 'Restaurant Roulette' : 'Meal Planner'}</span>
        <span className="bar-buttons">
          <button type="button" className="theme-btn" aria-label={`Theme: ${THEMES[theme].label}. Tap to change.`} onClick={() => setTheme(THEMES[theme].next)}>
            <span aria-hidden="true">{THEMES[theme].icon}</span> {THEMES[theme].label}
          </button>
          <button type="button" className="theme-btn" onClick={() => setBackupOpen(true)}>
            <span aria-hidden="true">{syncState.kind === 'signed-in' ? (syncState.online ? '☁️' : '⚠️') : '👥'}</span> Share
          </button>
        </span>
      </header>
      <main key={recipesRevision} className={recipe ? 'behind-sheet' : ''}>
        {tab === 'plan' && (
          <PlanView settings={settings} setSettings={setSettings} plan={plan} setPlan={setPlan} openRecipe={setRecipeId} print={setPrintMode} printPalette={printPalette} setPrintPalette={setPrintPalette} />
        )}
        {tab === 'recipes' && <RecipesView openRecipe={setRecipeId} />}
        {tab === 'eatout' && <EatOutView />}
      </main>
      <nav className="tabs no-print" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <span aria-hidden="true">{t.icon}</span>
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
              <FavoriteButton id={recipe.id} name={recipe.name} />
            </span>
          }>
          <RecipeDetail
            key={recipe.id}
            recipe={recipe}
            planAccess={{
              plan,
              setPlan,
              settings,
              setSettings,
              showPlan: () => {
                setRecipeId(null)
                setTab('plan')
              },
            }}
          />
        </Sheet>
      )}
    </div>
    {plan && printMode === 'menu' && <PrintMenu plan={plan} palette={printPalette} />}
    {plan && printMode === 'recipes' && <PrintRecipes plan={plan} />}
    </>
  )
}
