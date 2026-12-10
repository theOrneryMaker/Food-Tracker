import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { usePersistentState } from './storage'
import type { Prefs } from './planner'

/** Recipes the household loves (♥, picked more often) or doesn't want (👎, never picked at random). */
interface Marks {
  ids: string[]
  disliked: string[]
  isFavorite: (id: string) => boolean
  isDisliked: (id: string) => boolean
  toggle: (id: string) => void
  toggleDislike: (id: string) => void
  prefs: Prefs
}

const Ctx = createContext<Marks>({
  ids: [],
  disliked: [],
  isFavorite: () => false,
  isDisliked: () => false,
  toggle: () => {},
  toggleDislike: () => {},
  prefs: {},
})

const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = usePersistentState<string[]>('favorites', () => [])
  const [disliked, setDisliked] = usePersistentState<string[]>('disliked', () => [])
  // A recipe is either a favorite or kept out, never both.
  const toggle = useCallback(
    (id: string) => {
      setIds((cur) => flip(cur, id))
      setDisliked((cur) => cur.filter((x) => x !== id))
    },
    [setIds, setDisliked],
  )
  const toggleDislike = useCallback(
    (id: string) => {
      setDisliked((cur) => flip(cur, id))
      setIds((cur) => cur.filter((x) => x !== id))
    },
    [setIds, setDisliked],
  )
  const prefs = useMemo(() => ({ favorites: ids, disliked }), [ids, disliked])
  return (
    <Ctx.Provider
      value={{ ids, disliked, isFavorite: (id) => ids.includes(id), isDisliked: (id) => disliked.includes(id), toggle, toggleDislike, prefs }}
    >
      {children}
    </Ctx.Provider>
  )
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
      <Icon name="heart" size={20} className={on ? 'filled' : ''} />
    </button>
  )
}

export function DislikeButton({ id, name }: { id: string; name: string }) {
  const { isDisliked, toggleDislike } = useFavorites()
  const on = isDisliked(id)
  return (
    <button
      type="button"
      className={on ? 'dislike-btn on' : 'dislike-btn'}
      aria-pressed={on}
      aria-label={on ? `Put ${name} back in the rotation` : `Keep ${name} out of the rotation`}
      onClick={() => toggleDislike(id)}
    >
      <Icon name="thumbdown" size={20} />
    </button>
  )
}

/** ♥ or 👎 before a recipe name in lists. */
export function RecipeMark({ id }: { id: string }) {
  const { isFavorite, isDisliked } = useFavorites()
  if (isFavorite(id))
    return (
      <span className="fav-mark" role="img" aria-label="Favorite">
        <Icon name="heart" size={15} className="filled" />
      </span>
    )
  if (isDisliked(id))
    return (
      <span className="dislike-mark" role="img" aria-label="Kept out of the rotation">
        <Icon name="thumbdown" size={15} />
      </span>
    )
  return null
}
