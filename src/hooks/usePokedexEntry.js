import { useEffect, useState } from 'react'
import { fetchPokedexEntry } from '../api'

const EMPTY_RESULT = { key: null, data: null, error: null }

/**
 * Carrega a ficha completa da Pokédex para o `id` da rota. Resultados de uma
 * navegação anterior são ignorados, então Anterior/Próximo pode trocar de
 * Pokémon rapidamente sem que a resposta mais lenta sobrescreva a atual.
 */
export function usePokedexEntry(id) {
  const key = id == null ? '' : String(id)
  const [result, setResult] = useState(EMPTY_RESULT)

  const data = result.key === key ? result.data : null
  const error = result.key === key ? result.error : null
  const status = !key ? 'idle' : data ? 'ready' : error ? 'error' : 'loading'

  useEffect(() => {
    if (!key) return undefined

    let cancelled = false

    fetchPokedexEntry(key)
      .then((entry) => {
        if (cancelled) return
        setResult({ key, data: entry, error: null })
      })
      .catch((requestError) => {
        if (cancelled || requestError?.name === 'AbortError') return
        setResult({ key, data: null, error: requestError })
      })

    return () => {
      cancelled = true
    }
  }, [key])

  return { data, error, status }
}
