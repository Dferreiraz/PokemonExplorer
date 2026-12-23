import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { MAX_POKEDEX_ID, fetchPokemonDetail } from '../../api'
import { PokedexDevice } from '../../components/pokedex/PokedexDevice'
import { PokedexSearchHeader } from '../../components/pokedex/PokedexSearchHeader'
import { PokedexStatusScreen } from '../../components/pokedex/PokedexStatusScreen'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useCopyLink } from '../../hooks/useCopyLink'
import { useFavorites } from '../../hooks/useFavorites'
import { usePokedexEntry } from '../../hooks/usePokedexEntry'
import { usePokedexPrefetch } from '../../hooks/usePokedexPrefetch'

function describeEntryError(error) {
  if (!error) return null
  if (error.status === 404) return 'Pokémon não encontrado.'
  return error.message ?? 'Não foi possível carregar este Pokémon.'
}

export function PokedexPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, isInitialLoading, isTransitioning } = usePokedexEntry(id)

  const { favorites, toggleFavorite } = useFavorites()
  const { status: shareStatus, copy } = useCopyLink()
  const [isShiny, setIsShiny] = useState(false)
  const [activeTab, setActiveTab] = useState('info')
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)
  const searchControllerRef = useRef(null)

  const requestedId = Number(id)
  const currentId =
    Number.isInteger(requestedId) && requestedId > 0 ? requestedId : (data?.pokemon.id ?? null)

  // Prefetch só depois que a ficha atual estabilizou e sem busca em andamento.
  usePokedexPrefetch(data?.pokemon.id, !isTransitioning && !isSearching)

  useDocumentTitle(
    data
      ? `Pokédex #${data.pokemon.number} ${data.pokemon.displayName} — Pokémon Explorer`
      : 'Pokédex — Pokémon Explorer',
  )

  // Um erro de busca pertence ao endereço em que aconteceu.
  const activeSearchError =
    searchError && searchError.id === String(id) ? searchError.message : null

  useEffect(
    () => () => {
      searchControllerRef.current?.abort()
    },
    [],
  )

  const goTo = useCallback(
    (nextId) => {
      setSearchError(null)
      navigate(`/pokedex/${nextId}`)
    },
    [navigate],
  )

  const handleSearch = useCallback(
    async (term) => {
      searchControllerRef.current?.abort()
      const controller = new AbortController()
      searchControllerRef.current = controller

      setIsSearching(true)
      setSearchError(null)

      try {
        const detail = await fetchPokemonDetail(term, { signal: controller.signal })
        navigate(`/pokedex/${detail.id}`)
      } catch (requestError) {
        if (controller.signal.aborted || requestError?.name === 'AbortError') return
        setSearchError({ id: String(id), message: `Nenhum Pokémon encontrado para "${term}".` })
      } finally {
        if (!controller.signal.aborted && searchControllerRef.current === controller) {
          searchControllerRef.current = null
          setIsSearching(false)
        }
      }
    },
    [id, navigate],
  )

  const handleShare = useCallback(() => {
    const url = new URL(window.location.href)
    url.search = ''
    url.hash = ''
    copy(url.toString())
  }, [copy])

  const handlePrev = () => {
    if (!currentId) return
    goTo(currentId > 1 ? currentId - 1 : MAX_POKEDEX_ID)
  }

  const handleNext = () => {
    if (!currentId) return
    goTo(currentId < MAX_POKEDEX_ID ? currentId + 1 : 1)
  }

  const hasEntry = Boolean(data)
  const entryError = describeEntryError(error)
  const inlineError = activeSearchError ?? (hasEntry ? entryError : null)
  const hasCriticalError = !hasEntry && Boolean(entryError || activeSearchError)
  const showLoadingScreen = !hasEntry && !hasCriticalError && (isInitialLoading || isSearching)

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#2a2a26_0%,#141412_55%,#0c0c0b_100%)]">
      <PokedexSearchHeader onSearch={handleSearch} isSearching={isSearching} />

      {/* O chassi permanece montado durante trocas, buscas e erros não críticos. */}
      {hasEntry ? (
        <PokedexDevice
          entry={data}
          onPrev={handlePrev}
          onNext={handleNext}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isBusy={isTransitioning || isSearching}
          notice={inlineError}
          isFavorite={favorites.has(data.pokemon.id)}
          onToggleFavorite={toggleFavorite}
          isShiny={isShiny}
          onToggleShiny={() => setIsShiny((value) => !value)}
          onShare={handleShare}
          shareStatus={shareStatus}
        />
      ) : null}

      {hasCriticalError ? (
        <PokedexStatusScreen tone="error">
          {activeSearchError ?? entryError ?? 'Pokémon não encontrado.'}
        </PokedexStatusScreen>
      ) : null}

      {showLoadingScreen ? <PokedexStatusScreen>Carregando dados...</PokedexStatusScreen> : null}
    </div>
  )
}
