import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree/wght.css'
import './index.css'
import App from './App.tsx'
import { FavoritesProvider } from './lib/favorites.tsx'
import { setupBackButton } from './lib/native'
import { NoticeProvider } from './lib/undo'
import { loadSync } from './lib/syncStatus'

setupBackButton()
// Family sharing loads in the background so the app opens just as fast.
void loadSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FavoritesProvider>
      <NoticeProvider>
        <App />
      </NoticeProvider>
    </FavoritesProvider>
  </StrictMode>,
)
