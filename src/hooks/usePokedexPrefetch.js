import { useEffect } from 'react'
import { MAX_POKEDEX_ID, fetchPokedexEntry } from '../api'

/**
 * Agenda com baixa prioridade: idle do navegador quando disponível,
 * `setTimeout` como fallback (Safari antigo, ambientes sem a API).
 */
function scheduleIdle(callback) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(callback, { timeout: 2000 })
    return () => window.cancelIdleCallback(handle)
  }

  const handle = setTimeout(callback, 250)
  return () => clearTimeout(handle)
}

/**
 * Prefetch silencioso dos vizinhos da Pokédex depois que a ficha atual
 * estabilizou. Aproveita o cache compartilhado: Anterior/Próximo passa a ser
 * instantâneo para quem já foi prefetchado. Falhas são ignoradas de propósito
 * (é um trabalho oportunista, não um estado de UI).
 */
export function usePokedexPrefetch(currentId, enabled = true) {
  useEffect(() => {
    if (!enabled || !Number.isInteger(currentId) || currentId <= 0) return undefined

    const neighbors = []
    if (currentId > 1) neighbors.push(currentId - 1)
    if (currentId < MAX_POKEDEX_ID) neighbors.push(currentId + 1)
    if (neighbors.length === 0) return undefined

    let cancelled = false
    const cancel = scheduleIdle(() => {
      if (cancelled) return
      neighbors.forEach((id) => {
        fetchPokedexEntry(id).catch(() => {})
      })
    })

    return () => {
      cancelled = true
      cancel?.()
    }
  }, [currentId, enabled])
}
