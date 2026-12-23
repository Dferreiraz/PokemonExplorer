import { memo } from 'react'
import { PokemonCard } from './PokemonCard'

/**
 * As props da grade são estáveis durante digitação, abertura do modal e
 * navegação entre Pokémon; a memoização evita recriar os 24/48 elementos
 * quando nem `items` nem `details` mudaram. Lotes de detalhes e favoritos
 * continuam atualizando a grade normalmente.
 */
export const PokemonGrid = memo(function PokemonGrid({
  items,
  details,
  detailErrors,
  favorites,
  onSelect,
  onToggleFavorite,
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
      {items.map((entry) => (
        <li key={entry.id} className="h-full">
          <PokemonCard
            entry={entry}
            detail={details[entry.id]}
            failed={Boolean(detailErrors[entry.id])}
            isFavorite={Boolean(favorites?.has(entry.id))}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
          />
        </li>
      ))}
    </ul>
  )
})
