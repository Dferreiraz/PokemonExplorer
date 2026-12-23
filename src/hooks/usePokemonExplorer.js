import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  DETAIL_CONCURRENCY,
  PAGE_SIZE,
  SEARCH_DEBOUNCE_MS,
  fetchPokemonByType,
  fetchPokemonDetail,
  fetchPokemonIndex,
  fetchTypes,
  invalidatePokemonByType,
  invalidatePokemonDetail,
  invalidatePokemonIndex,
  invalidateTypes,
  matchesQuery,
  normalizeSearchText,
} from '../api'
import { useDebouncedValue } from './useDebouncedValue'

const EMPTY_INDEX = { data: null, error: null, attempt: 0 }
const EMPTY_TYPES = { data: null, error: null, attempt: 0 }
const EMPTY_TYPE = { typeName: null, data: null, error: null }

/**
 * Executa um carregamento cancelável. Se a Promise compartilhada do cache foi
 * abortada por um efeito anterior (StrictMode monta/desmonta/remonta), tenta
 * uma vez de novo agora que o in-flight já foi limpo.
 */
function runAbortable(controller, loader, { onSuccess, onError }) {
  let retried = false

  const run = () => {
    loader(controller.signal)
      .then((value) => {
        if (controller.signal.aborted) return
        onSuccess(value)
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error?.name === 'AbortError') {
          if (!retried) {
            retried = true
            run()
          }
          return
        }
        onError(error)
      })
  }

  run()
}

/**
 * Estado do Explorer: índice completo, filtro por tipo, busca local,
 * paginação progressiva e detalhes carregados apenas para os cards visíveis.
 *
 * Os status são derivados do estado assíncrono em vez de sincronizados por
 * efeitos, evitando renders em cascata.
 *
 * `deferDetails` pausa o carregamento dos detalhes da grade enquanto o modal
 * estiver aberto. O índice, os tipos e a paginação continuam funcionando; o
 * modal busca o próprio detalhe de forma independente.
 */
export function usePokemonExplorer({ deferDetails = false, idFilter = null } = {}) {
  const [query, setQueryState] = useState('')
  const debouncedQuery = useDebouncedValue(query, SEARCH_DEBOUNCE_MS)
  const normalizedQuery = useMemo(() => normalizeSearchText(debouncedQuery), [debouncedQuery])

  const [activeType, setActiveTypeState] = useState(null)

  const [indexState, setIndexState] = useState(EMPTY_INDEX)
  const [typesState, setTypesState] = useState(EMPTY_TYPES)
  const [typeState, setTypeState] = useState(EMPTY_TYPE)
  const [typeAttempt, setTypeAttempt] = useState(0)

  const [details, setDetails] = useState({})
  const [detailErrors, setDetailErrors] = useState({})
  const [detailAttempt, setDetailAttempt] = useState(0)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const requestedDetails = useRef(new Set())
  // Um clique duplo dispara dois eventos antes do próximo render; sem a trava,
  // cada evento avançaria uma página e a grade pularia 48 resultados.
  const loadMoreLock = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    runAbortable(controller, (signal) => fetchPokemonIndex({ signal }), {
      onSuccess: (data) => setIndexState((previous) => ({ ...previous, data, error: null })),
      onError: (error) => setIndexState((previous) => ({ ...previous, error })),
    })

    return () => controller.abort()
  }, [indexState.attempt])

  useEffect(() => {
    const controller = new AbortController()

    runAbortable(controller, (signal) => fetchTypes({ signal }), {
      onSuccess: (data) => setTypesState((previous) => ({ ...previous, data, error: null })),
      onError: (error) => setTypesState((previous) => ({ ...previous, error })),
    })

    return () => controller.abort()
  }, [typesState.attempt])

  useEffect(() => {
    if (!activeType) return undefined

    const controller = new AbortController()

    runAbortable(controller, (signal) => fetchPokemonByType(activeType, { signal }), {
      onSuccess: (data) => setTypeState({ typeName: activeType, data, error: null }),
      onError: (error) => setTypeState({ typeName: activeType, data: null, error }),
    })

    return () => controller.abort()
  }, [activeType, typeAttempt])

  const index = indexState.data
  const indexStatus = indexState.error ? 'error' : index ? 'ready' : 'loading'
  const indexError = indexState.error

  const types = typesState.data ?? []
  const typesStatus = typesState.error ? 'error' : typesState.data ? 'ready' : 'loading'
  const typesError = typesState.error

  const isTypeCurrent = Boolean(activeType) && typeState.typeName === activeType
  const typeMembers = isTypeCurrent ? typeState.data : null
  const typeError = isTypeCurrent ? typeState.error : null
  const typeStatus = !activeType ? 'idle' : typeError ? 'error' : typeMembers ? 'ready' : 'loading'

  const filtered = useMemo(() => {
    if (!index) return []
    const base = activeType ? typeMembers : index
    if (!base) return []
    const scoped = idFilter ? base.filter((entry) => idFilter.has(entry.id)) : base
    if (!normalizedQuery) return scoped
    return scoped.filter((entry) => matchesQuery(entry, normalizedQuery))
  }, [index, activeType, typeMembers, normalizedQuery, idFilter])

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount])

  // Só conta/retenta falhas dos cards que estão sendo exibidos agora; falhas de
  // resultados fora do filtro atual continuam registradas para quando voltarem.
  const visibleErrorIds = useMemo(
    () => visible.filter((entry) => Boolean(detailErrors[entry.id])).map((entry) => entry.id),
    [visible, detailErrors],
  )

  useEffect(() => {
    // Com o modal aberto a grade fica coberta: adiar os detalhes evita baixar
    // fichas que o usuário não está vendo. Ao fechar, o efeito roda de novo e
    // retoma somente o que ainda falta, preservando o que já está em `details`.
    if (deferDetails) return undefined
    if (visible.length === 0) return undefined

    const requested = requestedDetails.current
    const pending = visible.filter((entry) => !requested.has(entry.id))
    if (pending.length === 0) return undefined

    pending.forEach((entry) => requested.add(entry.id))

    // As requisições de detalhe compartilham o cache com o modal e os cards.
    // Abortar a Promise compartilhada poderia rejeitá-la para outro consumidor,
    // então o cancelamento aqui interrompe o loop, mas deixa o in-flight terminar
    // e popular o cache.
    const controller = new AbortController()
    const settledIds = new Set()

    const run = async () => {
      for (let start = 0; start < pending.length; start += DETAIL_CONCURRENCY) {
        const chunk = pending.slice(start, start + DETAIL_CONCURRENCY)
        const settled = await Promise.allSettled(chunk.map((entry) => fetchPokemonDetail(entry.id)))

        if (controller.signal.aborted) return

        const loaded = {}
        const failed = []

        settled.forEach((result, position) => {
          const entry = chunk[position]
          // Sucessos e falhas já resolveram: não devem ser reenfileirados só
          // porque o filtro mudou. O retry explícito do aviso é que reabre.
          settledIds.add(entry.id)
          if (result.status === 'fulfilled') {
            loaded[entry.id] = result.value
          } else {
            failed.push(entry.id)
          }
        })

        if (Object.keys(loaded).length > 0) {
          setDetails((previous) => ({ ...previous, ...loaded }))

          // Um detalhe que passou a carregar não deve manter o aviso de falha.
          const loadedIds = Object.keys(loaded).map(Number)
          setDetailErrors((previous) => {
            if (!loadedIds.some((id) => previous[id])) return previous
            const next = { ...previous }
            loadedIds.forEach((id) => {
              delete next[id]
            })
            return next
          })
        }

        if (failed.length > 0) {
          setDetailErrors((previous) => {
            const next = { ...previous }
            failed.forEach((id) => {
              next[id] = true
            })
            return next
          })
        }
      }
    }

    run()

    return () => {
      controller.abort()
      // IDs cujo carregamento foi interrompido voltam a ser elegíveis,
      // evitando cards presos no skeleton quando o filtro muda no meio.
      pending.forEach((entry) => {
        if (!settledIds.has(entry.id)) requested.delete(entry.id)
      })
    }
  }, [visible, detailAttempt, deferDetails])

  const setQuery = useCallback((value) => {
    setQueryState(value)
    setVisibleCount(PAGE_SIZE)
  }, [])

  const clearQuery = useCallback(() => {
    setQueryState('')
    setVisibleCount(PAGE_SIZE)
  }, [])

  const setActiveType = useCallback((type) => {
    setActiveTypeState(type)
    setVisibleCount(PAGE_SIZE)
  }, [])

  const clearFilters = useCallback(() => {
    setQueryState('')
    setActiveTypeState(null)
    setVisibleCount(PAGE_SIZE)
  }, [])

  const retryIndex = useCallback(() => {
    invalidatePokemonIndex()
    setIndexState((previous) => ({ ...previous, error: null, attempt: previous.attempt + 1 }))
  }, [])

  const retryTypes = useCallback(() => {
    invalidateTypes()
    setTypesState((previous) => ({ ...previous, error: null, attempt: previous.attempt + 1 }))
  }, [])

  const retryType = useCallback(() => {
    if (!activeType) return
    invalidatePokemonByType(activeType)
    setTypeState((previous) => ({ ...previous, error: null }))
    setTypeAttempt((attempt) => attempt + 1)
  }, [activeType])

  const retryDetails = useCallback(() => {
    if (visibleErrorIds.length === 0) return

    visibleErrorIds.forEach((id) => {
      requestedDetails.current.delete(id)
      invalidatePokemonDetail(id)
    })
    setDetailErrors((previous) => {
      const next = { ...previous }
      visibleErrorIds.forEach((id) => {
        delete next[id]
      })
      return next
    })
    setDetailAttempt((attempt) => attempt + 1)
  }, [visibleErrorIds])

  // O modal pode carregar um detalhe que a grade ainda tinha como falho.
  // Propaga o resultado para o card e remove o aviso correspondente.
  const registerDetail = useCallback((id, detail) => {
    if (!id || !detail) return

    requestedDetails.current.add(id)
    setDetails((previous) => (previous[id] === detail ? previous : { ...previous, [id]: detail }))
    setDetailErrors((previous) => {
      if (!previous[id]) return previous
      const next = { ...previous }
      delete next[id]
      return next
    })
  }, [])

  const loadMore = useCallback(() => {
    if (loadMoreLock.current) return
    loadMoreLock.current = true
    setVisibleCount((count) => count + PAGE_SIZE)
  }, [])

  // Libera o botão depois que a página pedida foi aplicada no estado.
  useEffect(() => {
    loadMoreLock.current = false
  }, [visibleCount])

  const isIndexLoading = indexStatus === 'loading'
  const isTypeLoading = Boolean(activeType) && typeStatus === 'loading'
  // A paginação é síncrona: novos cards entram imediatamente e carregam os
  // próprios detalhes em segundo plano (com concorrência limitada). O botão
  // não deve esperar por esses detalhes para liberar a próxima página.
  const isLoadingMore = isIndexLoading || isTypeLoading

  return {
    query,
    setQuery,
    clearQuery,
    debouncedQuery,
    normalizedQuery,
    isSearchPending: query !== debouncedQuery,

    activeType,
    setActiveType,
    clearFilters,

    types,
    typesStatus,
    typesError,
    retryTypes,

    indexStatus,
    indexError,
    retryIndex,
    indexTotal: index?.length ?? 0,

    typeStatus,
    typeError,
    retryType,

    items: visible,
    results: filtered,
    details,
    detailErrors,
    retryDetails,
    registerDetail,
    detailErrorCount: visibleErrorIds.length,

    total: filtered.length,
    loadedCount: visible.length,
    remaining: Math.max(filtered.length - visible.length, 0),
    loadMore,

    isInitialLoading: isIndexLoading || isTypeLoading,
    isIndexLoading,
    isTypeLoading,
    isLoadingMore,
    isFiltering: Boolean(normalizedQuery) || Boolean(activeType),
  }
}
