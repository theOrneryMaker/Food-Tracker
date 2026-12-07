import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dancing-script/latin-400.css'
import './index.css'
import App from './App.tsx'
import { FavoritesProvider } from './lib/favorites.tsx'
import { setupBackButton } from './lib/native'

setupBackButton()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FavoritesProvider>
      <App />
    </FavoritesProvider>
  </StrictMode>,
)
