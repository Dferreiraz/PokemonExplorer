import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AlertTriangle, Download, Refresh, Star, Upload } from '../../components/common/Icons'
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
import { useFavorites } from '../../hooks/useFavorites'
import { usePokemonExplorer } from '../../hooks/usePokemonExplorer'
import { usePokemonModal } from '../../hooks/usePokemonModal'
import { cn } from '../../lib/cn'
import { buildFavoritesExport, parseFavoritesImport } from '../../lib/favoritesTransfer'
import { parsePokemonId } from '../../lib/pokemonId'

export function ExplorerPage() {
  useDocumentTitle('Explorer — Pokémon Explorer')

  // O modal é dirigido pela URL. Ler o parâmetro aqui permite decidir a pausa
  // dos detalhes da grade antes de chamar o hook do Explorer.
  const [searchParams] = useSearchParams()
  const isModalOpen = parsePokemonId(searchParams.get('pokemon')) !== null

  // Favoritos vêm de uma store externa sincronizada com o IndexedDB.
  const {
    favorites,
    count: favoriteCount,
    toggleFavorite,
    mergeFavorites,
    getFavoriteIds,
  } = useFavorites()
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [transferStatus, setTransferStatus] = useState({ tone: 'idle', message: '' })
  const importInputRef = useRef(null)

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
  } = usePokemonExplorer({
    deferDetails: isModalOpen,
    idFilter: onlyFavorites ? favorites : null,
  })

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
    setOnlyFavorites(false)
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

  const handleExportFavorites = async () => {
    const ids = await getFavoriteIds()
    const payload = buildFavoritesExport(ids)
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'pokemon-favorites.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)

    setTransferStatus({
      tone: 'success',
      message: `${ids.length} favorito(s) exportado(s) para pokemon-favorites.json.`,
    })
  }

  const handleImportFavorites = async (event) => {
    const file = event.target.files?.[0]
    // Permite escolher o mesmo arquivo novamente depois de um erro.
    event.target.value = ''
    if (!file) return

    try {
      const parsed = parseFavoritesImport(await file.text())
      const added = mergeFavorites(parsed.ids)
      setTransferStatus({
        tone: 'success',
        message:
          added > 0
            ? `${added} favorito(s) importado(s) com sucesso.`
            : 'Nenhum favorito novo: os IDs já estavam salvos ou eram inválidos.',
      })
    } catch (error) {
      setTransferStatus({
        tone: 'error',
        message: error?.message ?? 'Não foi possível importar o arquivo.',
      })
    }
  }

  const activeTypeLabel = types.find((type) => type.name === activeType)?.label ?? activeType
  const isTypeResolving = Boolean(activeType) && typeStatus !== 'ready' && typeStatus !== 'error'

  const hasFatalError = indexStatus === 'error'
  const hasTypeError = typeStatus === 'error'
  const isResolving = isInitialLoading || isTypeResolving
  const showSkeleton = isResolving && !hasFatalError && !hasTypeError
  const showEmpty = !isResolving && !hasFatalError && !hasTypeError && total === 0
  const hasActiveFilters = isFiltering || onlyFavorites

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

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-4">
            <button
              type="button"
              onClick={() => setOnlyFavorites((value) => !value)}
              aria-pressed={onlyFavorites}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full border px-3 py-1.5 text-2xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none',
                onlyFavorites
                  ? 'border-brand-yellow/70 bg-brand-yellow/15 text-cream'
                  : 'border-line bg-ink-900/70 text-muted hover:border-cream/25 hover:text-cream',
              )}
            >
              <Star
                aria-hidden="true"
                className={cn('h-3.5 w-3.5', onlyFavorites && 'fill-current text-brand-yellow')}
              />
              Apenas favoritos
              <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-screen text-sm leading-none">
                {favoriteCount}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportFavorites}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-ink-900/70 px-3 py-1.5 text-2xs font-semibold text-muted transition hover:border-cream/25 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
              >
                <Download aria-hidden="true" className="h-3.5 w-3.5" />
                Exportar JSON
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-ink-900/70 px-3 py-1.5 text-2xs font-semibold text-muted transition hover:border-cream/25 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
              >
                <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                Importar JSON
              </button>

              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFavorites}
                aria-label="Importar favoritos de um arquivo JSON"
                className="sr-only"
              />
            </div>
          </div>

          <p
            role="status"
            aria-live="polite"
            className={cn(
              'mt-2 min-h-5 text-2xs',
              transferStatus.tone === 'error'
                ? 'text-brand-red'
                : transferStatus.tone === 'success'
                  ? 'text-brand-green'
                  : 'text-muted',
            )}
          >
            {transferStatus.message || 'Favoritos ficam salvos neste navegador (IndexedDB).'}
          </p>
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
                  isFiltering ? (
                    'Nenhum resultado para os filtros atuais'
                  ) : (
                    'Nenhum Pokémon disponível'
                  )
                ) : (
                  <>
                    Mostrando <span className="font-semibold text-cream">{loadedCount}</span> de{' '}
                    <span className="font-semibold text-cream">{total}</span>{' '}
                    {total === 1 ? 'Pokémon' : 'Pokémon'}
                    {hasActiveFilters ? ' no filtro atual' : ''}
                  </>
                )}
              </p>

              {hasActiveFilters ? (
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
                  favoritesOnly={onlyFavorites}
                  query={debouncedQuery.trim()}
                  typeLabel={activeTypeLabel}
                  onClearFilters={hasActiveFilters ? handleClearFilters : undefined}
                  onRetry={hasActiveFilters ? undefined : handleRetryIndex}
                />
              ) : (
                <ErrorBoundary
                  level={2}
                  scope="a lista de Pokémon"
                  resetKey={`${activeType ?? 'todos'}|${debouncedQuery}|${onlyFavorites ? 'favoritos' : 'todos'}`}
                >
                  <section aria-labelledby="explorer-results-heading">
                    <h2 id="explorer-results-heading" className="sr-only">
                      Resultados
                    </h2>
                    <PokemonGrid
                      items={items}
                      details={details}
                      detailErrors={detailErrors}
                      favorites={favorites}
                      onSelect={modal.open}
                      onToggleFavorite={toggleFavorite}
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
          isFavorite={modal.pokemonId !== null && favorites.has(modal.pokemonId)}
          onToggleFavorite={toggleFavorite}
          onClose={modal.close}
          onPrev={modal.goPrev}
          onNext={modal.goNext}
          onDetailLoaded={registerDetail}
        />
      ) : null}
    </section>
  )
}
