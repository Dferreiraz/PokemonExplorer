import { Layers, Refresh } from '../common/Icons'

export function LoadMoreButton({ remaining, onClick, isLoading }) {
  if (remaining <= 0) return null

  return (
    <div className="mt-8 flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-brand-blue-light/40 bg-brand-blue/15 px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand-blue/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
      >
        {isLoading ? (
          <Refresh aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" />
        ) : (
          <Layers aria-hidden="true" className="h-4 w-4" />
        )}
        {isLoading ? 'Carregando Pokémon…' : 'Carregar mais Pokémon'}
      </button>

      {/* O status de resultados (ExplorerPage) é a única região viva da
          paginação; o contador abaixo não deve anunciar de novo. */}
      <p className="text-2xs text-muted">
        {remaining.toLocaleString('pt-BR')}{' '}
        {remaining === 1 ? 'Pokémon restante' : 'Pokémon restantes'}
      </p>
    </div>
  )
}
