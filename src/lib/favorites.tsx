import { createContext, useCallback, useContext, type ReactNode } from 'react'
import { usePersistentState } from './storage'

interface Favorites {
  ids: string[]
  isFavorite: (id: string) => boolean
  toggle: (id: string) => void
}

const Ctx = createContext<Favorites>({ ids: [], isFavorite: () => false, toggle: () => {} })

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = usePersistentState<string[]>('favorites', () => [])
  const toggle = useCallback(
    (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])),
    [setIds],
  )
  return <Ctx.Provider value={{ ids, isFavorite: (id) => ids.includes(id), toggle }}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useFavorites = () => useContext(Ctx)

export function FavoriteButton({ id, name }: { id: string; name: string }) {
  const { isFavorite, toggle } = useFavorites()
  const on = isFavorite(id)
  return (
    <button
      type="button"
      className={on ? 'fav-btn on' : 'fav-btn'}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      onClick={() => toggle(id)}
    >
      {on ? '♥' : '♡'}
    </button>
  )
}
