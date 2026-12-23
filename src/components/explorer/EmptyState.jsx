import { Search } from '../common/Icons'

function buildMessage({ query, typeLabel, favoritesOnly }) {
  if (favoritesOnly) {
    if (query || typeLabel) {
      return {
        title: 'Nenhum favorito combina com esses filtros',
        description:
          'Ajuste a busca ou o tipo, ou desative “Apenas favoritos” para ver a Pokédex completa.',
      }
    }

    return {
      title: 'Nenhum favorito ainda',
      description:
        'Toque na estrela de um card do Explorer ou da Pokédex para guardar seus Pokémon aqui. Os favoritos ficam salvos neste navegador.',
    }
  }

  if (query && typeLabel) {
    return {
      title: 'Nenhum Pokémon combina esses filtros',
      description: `Não encontramos resultados para “${query}” entre os Pokémon do tipo ${typeLabel}. Tente outro termo ou remova o filtro de tipo.`,
    }
  }

  if (query) {
    return {
      title: 'Nenhum Pokémon encontrado',
      description: `Não encontramos nenhum Pokémon para “${query}”. Verifique o nome ou tente o número da Pokédex.`,
    }
  }

  if (typeLabel) {
    return {
      title: 'Nenhum Pokémon neste tipo',
      description: `A PokéAPI não retornou Pokémon para o tipo ${typeLabel}. Tente outro tipo.`,
    }
  }

  return {
    title: 'Nenhum Pokémon disponível',
    description: 'A lista veio vazia. Tente recarregar os dados.',
  }
}

export function EmptyState({ query, typeLabel, favoritesOnly = false, onClearFilters, onRetry }) {
  const { title, description } = buildMessage({ query, typeLabel, favoritesOnly })
  const action = onClearFilters
    ? { onClick: onClearFilters, label: 'Limpar busca e filtros' }
    : onRetry
      ? { onClick: onRetry, label: 'Tentar novamente' }
      : null

  return (
    <div className="flex flex-col items-center gap-3 rounded-4xl border border-dashed border-line bg-ink-900/40 px-6 py-14 text-center">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue/15 text-brand-blue-light"
      >
        <Search className="h-6 w-6" />
      </span>

      <h2 className="text-lg font-semibold text-cream">{title}</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted">{description}</p>

      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full border border-brand-blue-light/50 bg-brand-blue/15 px-4 py-2 text-sm font-semibold text-cream transition hover:bg-brand-blue/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  )
}
