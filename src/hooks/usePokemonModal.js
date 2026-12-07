import { useCallback, useEffect, useMemo } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { parsePokemonId } from '../lib/pokemonId'

const MODAL_HISTORY_STATE = { explorerModal: true }

/**
 * Sincroniza o modal com `?pokemon=`.
 *
 * Estratégia de histórico:
 * - abrir pelo card empilha uma entrada, então o botão Voltar fecha o modal;
 * - anterior/próximo substituem a entrada atual, para que Voltar continue
 *   fechando o modal em vez de percorrer cada Pokémon visitado;
 * - fechar usa `navigate(-1)` quando a entrada foi criada por nós e `replace`
 *   quando o modal veio de um link direto, sem deixar uma entrada morta.
 */
export function usePokemonModal(results = []) {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()

  const rawId = searchParams.get('pokemon')
  const pokemonId = parsePokemonId(rawId)

  // IDs inválidos não abrem o modal e são removidos da URL sem criar histórico.
  useEffect(() => {
    if (rawId === null || pokemonId !== null) return

    const next = new URLSearchParams(searchParams)
    next.delete('pokemon')
    setSearchParams(next, { replace: true, state: location.state })
  }, [rawId, pokemonId, searchParams, setSearchParams, location.state])

  const position = useMemo(() => {
    if (pokemonId === null) return -1
    return results.findIndex((entry) => entry.id === pokemonId)
  }, [results, pokemonId])

  const entry = position >= 0 ? results[position] : null
  const prevEntry = position > 0 ? results[position - 1] : null
  const nextEntry = position >= 0 && position < results.length - 1 ? results[position + 1] : null

  const open = useCallback(
    (id) => {
      const nextId = parsePokemonId(String(id))
      if (nextId === null) return

      // Usa o endereço atual no momento do clique para preservar os demais
      // parâmetros. O callback fica estável entre aberturas do modal, o que
      // permite que os cards memoizados evitem re-renderizações.
      const next = new URLSearchParams(window.location.search)
      next.set('pokemon', String(nextId))
      navigate(`?${next}`, { state: MODAL_HISTORY_STATE })
    },
    [navigate],
  )

  const goTo = useCallback(
    (id) => {
      const nextId = parsePokemonId(String(id))
      if (nextId === null) return

      const next = new URLSearchParams(searchParams)
      next.set('pokemon', String(nextId))
      setSearchParams(next, { replace: true, state: location.state })
    },
    [searchParams, setSearchParams, location.state],
  )

  const close = useCallback(() => {
    if (!searchParams.has('pokemon')) return

    if (location.state?.explorerModal) {
      navigate(-1)
      return
    }

    const next = new URLSearchParams(searchParams)
    next.delete('pokemon')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams, navigate, location.state])

  const goPrev = useCallback(() => {
    if (prevEntry) goTo(prevEntry.id)
  }, [prevEntry, goTo])

  const goNext = useCallback(() => {
    if (nextEntry) goTo(nextEntry.id)
  }, [nextEntry, goTo])

  return {
    pokemonId,
    entry,
    prevEntry,
    nextEntry,
    open,
    close,
    goPrev,
    goNext,
  }
}
