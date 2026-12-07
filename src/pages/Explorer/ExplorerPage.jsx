import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { AlertTriangle, Refresh } from '../../components/common/Icons'
import { ErrorBoundary } from '../../components/common/ErrorBoundary'
import { EmptyState } from '../../components/explorer/EmptyState'
import { ErrorState } from '../../components/explorer/ErrorState'
import { Explorer } from '../../components/explorer/Explorer'
import { LoadMoreButton } from '../../components/explorer/LoadMoreButton'
import { PokemonDetailModal } from '../../components/explorer/PokemonDetailModal'
import { PokemonGrid } from '../../components/explorer/PokemonGrid'
import { PokemonGridSkeleton } from '../../components/explorer/PokemonCardSkeleton'
import { SearchBar } from '../../components/explorer/SearchBar'
import { TypeFilter } from '../../components/explorer/TypeFilter'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { usePokemonExplorer } from '../../hooks/usePokemonExplorer'
import { usePokemonModal } from '../../hooks/usePokemonModal'
import { parsePokemonId } from '../../lib/pokemonId'

export function ExplorerPage() {
  useDocumentTitle('Explorer — Pokémon Explorer')

  // O modal é dirigido pela URL. Ler o parâmetro aqui permite decidir a pausa
  // dos detalhes da grade antes de chamar o hook do Explorer.
  const [searchParams] = useSearchParams()
  const isModalOpen = parsePokemonId(searchParams.get('pokemon')) !== null

  const {
    query,
    setQuery,
    clearQuery,
    debouncedQuery,
    isSearchPending,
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
    indexTotal,
    typeStatus,
    typeError,
    retryType,
    items,
    results,
    details,
    detailErrors,
    retryDetails,
    registerDetail,
    detailErrorCount,
    total,
    loadedCount,
    remaining,
    loadMore,
    isInitialLoading,
    isLoadingMore,
    isFiltering,
  } = usePokemonExplorer({ deferDetails: isModalOpen })

  const modal = usePokemonModal(results)
  const modalDetail = modal.pokemonId === null ? null : details[modal.pokemonId]

  const searchInputRef = useRef(null)
  const statusRef = useRef(null)
  const focusStatusAfterUpdate = useRef(false)

  // Alguns retries removem o controle acionado antes que o status exista.
  // O efeito aplica o foco somente depois que a região de status é montada.
  useEffect(() => {
    if (!focusStatusAfterUpdate.current) return
    const node = statusRef.current
    if (!node) return
    focusStatusAfterUpdate.current = false
    node.focus({ preventScroll: true })
  })

  const focusStatus = () => {
    const node = statusRef.current
    if (node) {
      node.focus({ preventScroll: true })
      return
    }
    focusStatusAfterUpdate.current = true
  }

  const handleClearFilters = () => {
    clearFilters()
    // O botão de limpar pode desmontar; o campo de busca permanece.
    searchInputRef.current?.focus({ preventScroll: true })
  }

  const handleRetryIndex = () => {
    focusStatus()
    retryIndex()
  }

  const handleRetryDetails = () => {
    focusStatus()
    retryDetails()
  }

  const handleRetryType = () => {
    focusStatus()
    retryType()
  }

  const handleLoadMore = () => {
    // O botão fica desabilitado durante o carregamento; o status permanece.
    focusStatus()
    loadMore()
  }

  const activeTypeLabel = types.find((type) => type.name === activeType)?.label ?? activeType
  const isTypeResolving = Boolean(activeType) && typeStatus !== 'ready' && typeStatus !== 'error'

  const hasFatalError = indexStatus === 'error'
  const hasTypeError = typeStatus === 'error'
  const isResolving = isInitialLoading || isTypeResolving
  const showSkeleton = isResolving && !hasFatalError && !hasTypeError
  const showEmpty = !isResolving && !hasFatalError && !hasTypeError && total === 0

  return (
    <section className="relative pb-20 pt-8 sm:pt-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-hero-halo opacity-60"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Explorer totalSpecies={indexTotal} totalTypes={types.length} />

        <div className="mt-6 rounded-4xl border border-line bg-ink-900/50 p-4 shadow-explorer-card sm:p-6">
          <SearchBar
            value={query}
            onChange={setQuery}
            onClear={clearQuery}
            isPending={isSearchPending}
            inputRef={searchInputRef}
          />

          <TypeFilter
            types={types}
            status={typesStatus}
            error={typesError}
            activeType={activeType}
            onSelect={setActiveType}
            onClear={() => setActiveType(null)}
            onRetry={retryTypes}
          />
        </div>

        {hasFatalError ? (
          <div className="mt-8">
            <ErrorState
              title="Não foi possível carregar a Pokédex"
              description={
                indexError?.message ??
                'A comunicação com a PokéAPI falhou. Isso pode ser instabilidade de rede ou limite de requisições.'
              }
              onRetry={handleRetryIndex}
            />
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p
                ref={statusRef}
                tabIndex={-1}
                className="rounded text-sm text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
                aria-live="polite"
              >
                {hasTypeError ? null : showSkeleton ? (
                  'Carregando Pokédex…'
                ) : total === 0 ? (
                  isFiltering ? 'Nenhum resultado para os filtros atuais' : 'Nenhum Pokémon disponível'
                ) : (
                  <>
                    Mostrando <span className="font-semibold text-cream">{loadedCount}</span> de{' '}
                    <span className="font-semibold text-cream">{total}</span>{' '}
                    {total === 1 ? 'Pokémon' : 'Pokémon'}
                    {isFiltering ? ' no filtro atual' : ''}
                  </>
                )}
              </p>

              {isFiltering ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-ink-900/70 px-3 py-1.5 text-2xs font-semibold text-muted transition hover:border-cream/25 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
                >
                  Limpar busca e filtros
                </button>
              ) : null}
            </div>

            {detailErrorCount > 0 ? (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-red/40 bg-brand-red/10 px-4 py-3 text-sm text-cream/85"
              >
                <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-red" />
                <span className="min-w-0 flex-1">
                  {detailErrorCount === 1
                    ? 'Um Pokémon não pôde ser carregado por completo.'
                    : `${detailErrorCount} Pokémon não puderam ser carregados por completo.`}
                </span>
                <button
                  type="button"
                  onClick={handleRetryDetails}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-2xs font-semibold text-cream transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
                >
                  <Refresh aria-hidden="true" className="h-3.5 w-3.5" />
                  Tentar novamente
                </button>
              </div>
            ) : null}

            <div className="mt-5">
              {hasTypeError ? (
                <ErrorState
                  compact
                  title={`Não foi possível carregar o tipo ${activeTypeLabel ?? ''}`.trim()}
                  description={
                    typeError?.message ?? 'A consulta de tipos da PokéAPI falhou. Tente novamente.'
                  }
                  onRetry={handleRetryType}
                />
              ) : showSkeleton ? (
                <PokemonGridSkeleton count={8} />
              ) : showEmpty ? (
                <EmptyState
                  query={debouncedQuery.trim()}
                  typeLabel={activeTypeLabel}
                  onClearFilters={isFiltering ? handleClearFilters : undefined}
                  onRetry={isFiltering ? undefined : handleRetryIndex}
                />
              ) : (
                <ErrorBoundary
                  level={2}
                  scope="a lista de Pokémon"
                  resetKey={`${activeType ?? 'todos'}|${debouncedQuery}`}
                >
                  <section aria-labelledby="explorer-results-heading">
                    <h2 id="explorer-results-heading" className="sr-only">
                      Resultados
                    </h2>
                    <PokemonGrid
                      items={items}
                      details={details}
                      detailErrors={detailErrors}
                      onSelect={modal.open}
                    />
                    <LoadMoreButton
                      remaining={remaining}
                      onClick={handleLoadMore}
                      isLoading={isLoadingMore}
                    />
                  </section>
                </ErrorBoundary>
              )}
            </div>
          </>
        )}
      </div>

      {modal.pokemonId !== null ? (
        <PokemonDetailModal
          pokemonId={modal.pokemonId}
          entry={modal.entry}
          cachedDetail={modalDetail}
          prevEntry={modal.prevEntry}
          nextEntry={modal.nextEntry}
          onClose={modal.close}
          onPrev={modal.goPrev}
          onNext={modal.goNext}
          onDetailLoaded={registerDetail}
        />
      ) : null}
    </section>
  )
}
