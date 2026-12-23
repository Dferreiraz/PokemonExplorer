import { useCallback, useSyncExternalStore } from 'react'
import { favoritesStore } from '../lib/favoritesStore'

/** Assina a store global de favoritos e expõe ações estáveis. */
export function useFavorites() {
  const favorites = useSyncExternalStore(
    favoritesStore.subscribe,
    favoritesStore.getSnapshot,
    favoritesStore.getSnapshot,
  )

  const toggleFavorite = useCallback((id) => favoritesStore.toggle(id), [])
  const mergeFavorites = useCallback((ids) => favoritesStore.addMany(ids), [])
  const getFavoriteIds = useCallback(() => favoritesStore.getIds(), [])

  return {
    favorites,
    count: favorites.size,
    toggleFavorite,
    mergeFavorites,
    getFavoriteIds,
  }
}
