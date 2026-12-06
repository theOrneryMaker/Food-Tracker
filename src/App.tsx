import { useEffect, useState } from 'react'
import type { PlanSettings, WeekPlan } from './types'
import { defaultSettings } from './lib/planner'
import { getRecipe } from './lib/recipes'
import { usePersistentState } from './lib/storage'
import { PlanView } from './components/PlanView'
import { GroceryView } from './components/GroceryView'
import { RecipesView } from './components/RecipesView'
import { RecipeDetail } from './components/RecipeDetail'
import { Sheet } from './components/Sheet'

type Tab = 'plan' | 'groceries' | 'recipes'
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'plan', label: 'Plan', icon: '📅' },
  { id: 'groceries', label: 'Groceries', icon: '🛒' },
  { id: 'recipes', label: 'Recipes', icon: '📖' },
]

export default function App() {
  const [tab, setTab] = usePersistentState<Tab>('tab', () => 'plan')
  const [settings, setSettings] = usePersistentState<PlanSettings>('plan-settings', defaultSettings)
  const [plan, setPlan] = usePersistentState<WeekPlan | null>('plan', () => null)
  const [recipeId, setRecipeId] = useState<string | null>(null)
  const recipe = getRecipe(recipeId)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  return (
    <div className="app">
      <main className={recipe ? 'behind-sheet' : ''}>
        {tab === 'plan' && (
          <PlanView settings={settings} setSettings={setSettings} plan={plan} setPlan={setPlan} openRecipe={setRecipeId} />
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
        <Sheet title={recipe.name} onClose={() => setRecipeId(null)}>
          <RecipeDetail recipe={recipe} />
        </Sheet>
      )}
    </div>
  )
}
