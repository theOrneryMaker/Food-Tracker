import { useEffect, useState } from 'react'
import type { PlanSettings, Theme, WeekPlan } from './types'
import { defaultSettings } from './lib/planner'
import { getRecipe, refreshRecipes, useRecipesRevision } from './lib/recipes'
import { usePersistentState } from './lib/storage'
import { PlanView } from './components/PlanView'
import { GroceryView } from './components/GroceryView'
import { RecipesView } from './components/RecipesView'
import { RecipeDetail } from './components/RecipeDetail'
import { Sheet } from './components/Sheet'
import { DislikeButton, FavoriteButton } from './lib/favorites'
import { PrintMenu, PrintRecipes, type PrintMode, type PrintPalette } from './components/PrintSheets'

type Tab = 'plan' | 'groceries' | 'recipes'
const THEMES: Record<Theme, { next: Theme; icon: string; label: string }> = {
  light: { next: 'dark', icon: '☀️', label: 'Light' },
  dark: { next: 'auto', icon: '🌙', label: 'Dark' },
  auto: { next: 'light', icon: '🌗', label: 'Auto' },
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'plan', label: 'Plan', icon: '📅' },
  { id: 'groceries', label: 'Groceries', icon: '🛒' },
  { id: 'recipes', label: 'Recipes', icon: '📖' },
]

export default function App() {
  const [tab, setTab] = usePersistentState<Tab>('tab', () => 'plan')
  const [settings, setSettings] = usePersistentState<PlanSettings>('plan-settings', defaultSettings)
  const [plan, setPlan] = usePersistentState<WeekPlan | null>('plan', () => null)
  const [theme, setTheme] = usePersistentState<Theme>('theme', () => 'light')
  const [printMode, setPrintMode] = useState<PrintMode | null>(null)
  const [printPalette, setPrintPalette] = usePersistentState<PrintPalette>('print-palette', () => 'pastel')
  const [recipeId, setRecipeId] = useState<string | null>(null)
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
    const done = () => setPrintMode(null)
    window.addEventListener('afterprint', done)
    // Wait for the sheet's fonts (the script title) before opening the print dialog.
    let cancelled = false
    const t = setTimeout(() => void document.fonts.ready.then(() => !cancelled && window.print()), 50)
    return () => {
      cancelled = true
      clearTimeout(t)
      window.removeEventListener('afterprint', done)
      delete document.body.dataset.print
      page.remove()
    }
  }, [printMode])

  return (
    <>
    <div className="app">
      <header className="app-bar no-print">
        <span className="app-name">Food Tracker</span>
        <button type="button" className="theme-btn" aria-label={`Theme: ${THEMES[theme].label}. Tap to change.`} onClick={() => setTheme(THEMES[theme].next)}>
          <span aria-hidden="true">{THEMES[theme].icon}</span> {THEMES[theme].label}
        </button>
      </header>
      <main key={recipesRevision} className={recipe ? 'behind-sheet' : ''}>
        {tab === 'plan' && (
          <PlanView settings={settings} setSettings={setSettings} plan={plan} setPlan={setPlan} openRecipe={setRecipeId} print={setPrintMode} printPalette={printPalette} setPrintPalette={setPrintPalette} />
        )}
        {tab === 'groceries' && <GroceryView plan={plan} goToPlan={() => setTab('plan')} />}
        {tab === 'recipes' && <RecipesView openRecipe={setRecipeId} />}
      </main>
      <nav className="tabs no-print" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
      {recipe && (
        <Sheet title={recipe.name} onClose={() => setRecipeId(null)} action={
            <span className="sheet-actions">
              <DislikeButton id={recipe.id} name={recipe.name} />
              <FavoriteButton id={recipe.id} name={recipe.name} />
            </span>
          }>
          <RecipeDetail recipe={recipe} />
        </Sheet>
      )}
    </div>
    {plan && printMode === 'menu' && <PrintMenu plan={plan} palette={printPalette} />}
    {plan && printMode === 'recipes' && <PrintRecipes plan={plan} />}
    </>
  )
}
