import { memo } from 'react'
import { cn } from '../../lib/cn'
import { getTypeStyle } from '../../lib/typeStyles'
import { Star } from '../common/Icons'
import { PokemonArtwork } from './PokemonArtwork'
import { TypeBadge } from './TypeBadge'

/**
 * Memoizado porque a grade mantém os mesmos objetos `entry`/`detail` para os
 * cards inalterados. Um lote de detalhes, uma tecla digitada ou um favorito
 * atualiza apenas os cards afetados, em vez dos 24/48 visíveis.
 */
export const PokemonCard = memo(function PokemonCard({
  entry,
  detail,
  failed = false,
  isFavorite = false,
  onSelect,
  onToggleFavorite,
}) {
  const types = detail?.types ?? []
  const primaryType = types[0] ?? 'normal'
  const style = getTypeStyle(primaryType)
  const isLoading = !detail && !failed

  // O card ocupa 128 px: o sprite padrão (96 px) evita baixar a arte oficial
  // em tamanho grande. Se ele não existir, a arte oficial continua como rede
  // de segurança para o card não ficar vazio.
  const spriteImage = detail?.sprites?.default ?? null
  const image = spriteImage ?? detail?.image ?? null

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-ink-900/70 transition duration-300 hover:-translate-y-1 hover:border-cream/20 hover:shadow-explorer-card motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        style.hover,
      )}
    >
      <div className="relative flex h-40 items-center justify-center overflow-hidden bg-ink-950/60">
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -top-12 left-1/2 h-36 w-36 -translate-x-1/2 rounded-full blur-2xl',
            style.glow,
          )}
        />

        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/10 bg-ink-950/80 px-2 py-0.5 font-screen text-sm leading-none text-muted">
          #{entry.number}
        </span>

        <button
          type="button"
          onClick={() => onToggleFavorite?.(entry.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `Remover ${entry.displayName} dos favoritos`
              : `Adicionar ${entry.displayName} aos favoritos`
          }
          title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          className={cn(
            'absolute right-2 top-2 z-30 flex h-11 w-11 items-center justify-center rounded-full border bg-ink-950/85 transition hover:border-brand-yellow/60 hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none',
            isFavorite ? 'border-brand-yellow/60 text-brand-yellow' : 'border-white/10 text-muted',
          )}
        >
          <Star aria-hidden="true" className={cn('h-4 w-4', isFavorite && 'fill-current')} />
        </button>

        <PokemonArtwork
          image={image}
          name={entry.displayName}
          alt={spriteImage ? `Sprite de ${entry.displayName}` : undefined}
          loading={isLoading}
          failed={failed}
          className="h-32 w-32"
          imageClassName={cn(
            'relative drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]',
            spriteImage && '[image-rendering:pixelated]',
          )}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-3.5 pb-4 pt-3">
        <h3
          className="truncate text-sm font-semibold tracking-tight text-cream sm:text-base"
          title={entry.displayName}
        >
          {entry.displayName}
        </h3>

        {types.length > 0 ? (
          <ul className="mt-auto flex flex-wrap gap-1.5">
            {types.map((type) => (
              <li key={type}>
                <TypeBadge type={type} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-auto text-2xs text-muted">
            {isLoading ? 'Carregando tipos…' : 'Tipos indisponíveis'}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onSelect?.(entry.id)}
        aria-label={`Ver detalhes de ${entry.displayName}`}
        className="absolute inset-0 z-20 cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-yellow"
      />
    </article>
  )
})
