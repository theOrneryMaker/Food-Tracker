import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { usePersistentState } from './storage'
import type { Prefs } from './planner'

/**
 * Recipes the household loves (♥, picked more often), tried and liked (👍, just a note:
 * picked as often as any other) or doesn't want (👎, never picked at random).
 */
interface Marks {
  ids: string[]
  liked: string[]
  disliked: string[]
  isFavorite: (id: string) => boolean
  isLiked: (id: string) => boolean
  isDisliked: (id: string) => boolean
  toggle: (id: string) => void
  toggleLike: (id: string) => void
  toggleDislike: (id: string) => void
  prefs: Prefs
}

const Ctx = createContext<Marks>({
  ids: [],
  liked: [],
  disliked: [],
  isFavorite: () => false,
  isLiked: () => false,
  isDisliked: () => false,
  toggle: () => {},
  toggleLike: () => {},
  toggleDislike: () => {},
  prefs: {},
})

const without = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : list)
const flip = (list: string[], id: string) => (list.includes(id) ? without(list, id) : [...list, id])

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = usePersistentState<string[]>('favorites', () => [])
  const [savedLiked, setLiked] = usePersistentState<string[]>('liked', () => [])
  const [disliked, setDisliked] = usePersistentState<string[]>('disliked', () => [])
  // A recipe has at most one mark. A phone still on an older version doesn't know about 👍 and
  // can add ♥ or 👎 without clearing it, so those two win over a leftover 👍.
  const liked = useMemo(() => savedLiked.filter((id) => !ids.includes(id) && !disliked.includes(id)), [savedLiked, ids, disliked])
  const toggle = useCallback(
    (id: string) => {
      setIds((cur) => flip(cur, id))
      setLiked((cur) => without(cur, id))
      setDisliked((cur) => without(cur, id))
    },
    [setIds, setLiked, setDisliked],
  )
  const toggleLike = useCallback(
    (id: string) => {
      const on = liked.includes(id)
      setLiked((cur) => (on ? without(cur, id) : [...without(cur, id), id]))
      setIds((cur) => without(cur, id))
      setDisliked((cur) => without(cur, id))
    },
    [liked, setIds, setLiked, setDisliked],
  )
  const toggleDislike = useCallback(
    (id: string) => {
      setDisliked((cur) => flip(cur, id))
      setIds((cur) => without(cur, id))
      setLiked((cur) => without(cur, id))
    },
    [setIds, setLiked, setDisliked],
  )
  const prefs = useMemo(() => ({ favorites: ids, disliked }), [ids, disliked])
  return (
    <Ctx.Provider
      value={{
        ids,
        liked,
        disliked,
        isFavorite: (id) => ids.includes(id),
        isLiked: (id) => liked.includes(id),
        isDisliked: (id) => disliked.includes(id),
        toggle,
        toggleLike,
        toggleDislike,
        prefs,
      }}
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

export function LikeButton({ id, name }: { id: string; name: string }) {
  const { isLiked, toggleLike } = useFavorites()
  const on = isLiked(id)
  return (
    <button
      type="button"
      className={on ? 'like-btn on' : 'like-btn'}
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from liked recipes` : `Mark ${name} as liked`}
      onClick={() => toggleLike(id)}
    >
      <Icon name="thumbup" size={20} />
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

/** ♥, 👍 or 👎 before a recipe name in lists. */
export function RecipeMark({ id }: { id: string }) {
  const { isFavorite, isLiked, isDisliked } = useFavorites()
  if (isFavorite(id))
    return (
      <span className="fav-mark" role="img" aria-label="Favorite">
        <Icon name="heart" size={15} className="filled" />
      </span>
    )
  if (isLiked(id))
    return (
      <span className="like-mark" role="img" aria-label="Liked">
        <Icon name="thumbup" size={15} />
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
