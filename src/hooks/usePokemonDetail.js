import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonDetail, invalidatePokemonDetail } from '../api'

const EMPTY_RESULT = { id: null, data: null, error: null }

/**
 * Detalhe de um único Pokémon para o modal. Reaproveita o detalhe já
 * carregado pela grade e, quando necessário, usa `fetchPokemonDetail`,
 * que compartilha cache e deduplicação com o Explorer.
 */
export function usePokemonDetail(id, cachedDetail = null) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(EMPTY_RESULT)

  const data = cachedDetail ?? (result.id === id ? result.data : null)
  const error = cachedDetail ? null : result.id === id ? result.error : null
  const status = !id ? 'idle' : data ? 'ready' : error ? 'error' : 'loading'

  useEffect(() => {
    if (!id || cachedDetail) return undefined

    let cancelled = false

    fetchPokemonDetail(id)
      .then((detail) => {
        if (cancelled) return
        setResult({ id, data: detail, error: null })
      })
      .catch((requestError) => {
        if (cancelled || requestError?.name === 'AbortError') return
        setResult({ id, data: null, error: requestError })
      })

    return () => {
      cancelled = true
    }
  }, [id, cachedDetail, attempt])

  const retry = useCallback(() => {
    if (!id) return

    invalidatePokemonDetail(id)
    setResult({ id, data: null, error: null })
    setAttempt((value) => value + 1)
  }, [id])

  return { data, error, status, retry }
}
