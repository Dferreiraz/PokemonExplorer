import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { MAX_POKEDEX_ID, fetchPokemonDetail } from '../../api'
import { PokedexDevice } from '../../components/pokedex/PokedexDevice'
import { PokedexSearchHeader } from '../../components/pokedex/PokedexSearchHeader'
import { PokedexStatusScreen } from '../../components/pokedex/PokedexStatusScreen'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { usePokedexEntry } from '../../hooks/usePokedexEntry'

export function PokedexPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, status } = usePokedexEntry(id)

  const [activeTab, setActiveTab] = useState('info')
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)

  const activeSearchError =
    searchError && searchError.key === String(id) ? searchError.message : null
  const hasError = status === 'error' || Boolean(activeSearchError)
  const showDevice = status === 'ready' && !isSearching && !activeSearchError
  const isLoading = !hasError && (status === 'loading' || status === 'idle' || isSearching)

  useDocumentTitle(
    data
      ? `Pokédex #${data.pokemon.number} ${data.pokemon.displayName} — Pokémon Explorer`
      : 'Pokédex — Pokémon Explorer',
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
      if (isSearching) return

      setIsSearching(true)
      setSearchError(null)

      try {
        const detail = await fetchPokemonDetail(term)
        navigate(`/pokedex/${detail.id}`)
      } catch {
        setSearchError({ key: String(id), message: 'Pokémon não encontrado.' })
      } finally {
        setIsSearching(false)
      }
    },
    [id, isSearching, navigate],
  )

  const pokemonId = data?.pokemon.id ?? null

  const handlePrev = () => {
    if (!pokemonId) return
    goTo(pokemonId > 1 ? pokemonId - 1 : MAX_POKEDEX_ID)
  }

  const handleNext = () => {
    if (!pokemonId) return
    goTo(pokemonId < MAX_POKEDEX_ID ? pokemonId + 1 : 1)
  }

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#2a2a26_0%,#141412_55%,#0c0c0b_100%)]">
      <PokedexSearchHeader onSearch={handleSearch} isSearching={isSearching} />

      {showDevice ? (
        <PokedexDevice
          entry={data}
          onPrev={handlePrev}
          onNext={handleNext}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      ) : null}

      {hasError ? (
        <PokedexStatusScreen tone="error">
          {activeSearchError ?? 'Pokémon não encontrado.'}
        </PokedexStatusScreen>
      ) : null}

      {isLoading ? <PokedexStatusScreen>Carregando dados...</PokedexStatusScreen> : null}
    </div>
  )
}
