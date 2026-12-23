import { usePreloadedImage } from '../../hooks/usePreloadedImage'
import { cn } from '../../lib/cn'
import { pokedexTypeClass } from '../../lib/pokedexStyles'
import { Link as LinkIcon, Sparkles, Star } from '../common/Icons'
import { DeviceLights, ScreenScan } from './DeviceChrome'

function MetricCard({ label, value }) {
  return (
    <div className="rounded-[10px] border border-screen-line bg-white/55 p-2 text-center">
      <span className="block text-[10px] font-bold uppercase tracking-[0.5px] text-[#46453F]">
        {label}
      </span>
      <strong className="font-screen text-[20px] text-screen-ink">{value}</strong>
    </div>
  )
}

export function PokedexLeftPanel({
  entry,
  onPrev,
  onNext,
  isBusy = false,
  isFavorite = false,
  onToggleFavorite,
  isShiny = false,
  onToggleShiny,
  onShare,
  shareStatus = 'idle',
}) {
  const { pokemon, species } = entry
  const shinyArtwork = pokemon.sprites.artworkShiny ?? pokemon.sprites.shiny
  const hasShiny = Boolean(shinyArtwork)
  const showShiny = isShiny && hasShiny
  const artwork = showShiny ? shinyArtwork : pokemon.sprites.artwork || pokemon.sprites.default
  const { image, isLoading: isImageLoading } = usePreloadedImage(artwork)
  const isUpdating = isBusy || isImageLoading
  const height = pokemon.heightMeters != null ? `${pokemon.heightMeters.toFixed(1)} m` : '—'
  const weight = pokemon.weightKg != null ? `${pokemon.weightKg.toFixed(1)} kg` : '—'
  const shareLabel =
    shareStatus === 'copied'
      ? 'Link copiado!'
      : shareStatus === 'error'
        ? 'Falha ao copiar'
        : 'Copiar link'

  return (
    <section
      aria-label={`Ficha de ${pokemon.displayName}`}
      aria-busy={isUpdating}
      className="relative z-[2] min-w-0 flex-none rounded-t-[26px] rounded-b-[8px] bg-pokedex-shell p-[18px] lg:flex-[1.05] lg:rounded-l-[26px] lg:rounded-r-[8px]"
    >
      <DeviceLights isBusy={isUpdating} />

      <div className="relative rounded-[16px] border-[10px] border-black bg-screen bg-pokedex-screen p-[14px] shadow-[inset_0_0_0_3px_rgba(0,0,0,0.15),inset_0_0_30px_rgba(0,0,0,0.08)]">
        <div className="mb-[2px] flex items-baseline justify-between font-screen text-[22px] text-screen-ink">
          <span>№ {String(pokemon.id).padStart(3, '0')}</span>
          <span>{species.generation ? `GEN ${species.generation.toUpperCase()}` : 'GEN —'}</span>
        </div>

        <h2 className="m-0 mb-2 text-[clamp(20px,2.4vw,26px)] font-bold capitalize text-black">
          {pokemon.displayName}
        </h2>

        <div className="relative mb-[10px] flex h-[min(38vw,240px)] items-center justify-center overflow-hidden rounded-[8px] border-2 border-screen-line bg-[linear-gradient(180deg,#ffffff,#E9F1E6)]">
          {image ? (
            <img
              src={image}
              alt={`Arte oficial de ${pokemon.displayName}`}
              className={cn(
                'max-h-[85%] max-w-[80%] object-contain drop-shadow-[0_8px_8px_rgba(0,0,0,0.25)] transition-opacity duration-300 motion-reduce:transition-none',
                isUpdating ? 'opacity-60' : 'opacity-100',
              )}
            />
          ) : (
            <span className="font-screen text-lg text-screen-ink">Imagem indisponível</span>
          )}
          {isUpdating ? <ScreenScan className="via-[#182B1C]/15" /> : null}
        </div>

        <div className="mb-[10px] flex flex-wrap gap-2">
          {pokemon.types.map((type) => (
            <span
              key={type}
              className={cn(
                'rounded-full px-[14px] py-[5px] text-[12px] font-bold uppercase tracking-[0.4px] text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.2),0_2px_3px_rgba(0,0,0,0.25)]',
                pokedexTypeClass(type),
              )}
            >
              {type}
            </span>
          ))}
        </div>

        <div className="mb-2 grid grid-cols-3 gap-2">
          <MetricCard label="Altura" value={height} />
          <MetricCard label="Peso" value={weight} />
          <MetricCard label="Exp. Base" value={pokemon.baseExperience ?? '—'} />
        </div>

        <div className="mb-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite?.(pokemon.id)}
            aria-pressed={isFavorite}
            className={cn(
              'inline-flex min-h-11 flex-1 basis-[110px] items-center justify-center gap-1.5 rounded-[10px] border px-2 py-2 text-[11px] font-bold uppercase tracking-[0.3px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none',
              isFavorite
                ? 'border-[#b39a1f] bg-brand-yellow/35 text-[#5c4700]'
                : 'border-screen-line bg-white/55 text-[#46453F] hover:bg-white',
            )}
          >
            <Star aria-hidden="true" className={cn('h-3.5 w-3.5', isFavorite && 'fill-current')} />
            {isFavorite ? 'Favoritado' : 'Favoritar'}
          </button>

          <button
            type="button"
            onClick={onToggleShiny}
            aria-pressed={showShiny}
            disabled={!hasShiny}
            title={hasShiny ? undefined : 'Este Pokémon não possui sprite shiny'}
            className={cn(
              'inline-flex min-h-11 flex-1 basis-[110px] items-center justify-center gap-1.5 rounded-[10px] border px-2 py-2 text-[11px] font-bold uppercase tracking-[0.3px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none',
              showShiny
                ? 'border-[#b39a1f] bg-brand-yellow/35 text-[#5c4700]'
                : 'border-screen-line bg-white/55 text-[#46453F] hover:bg-white',
            )}
          >
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            {showShiny ? 'Shiny' : 'Padrão'}
          </button>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex min-h-11 flex-1 basis-[110px] items-center justify-center gap-1.5 rounded-[10px] border border-screen-line bg-white/55 px-2 py-2 text-[11px] font-bold uppercase tracking-[0.3px] text-[#46453F] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            <LinkIcon aria-hidden="true" className="h-3.5 w-3.5" />
            {shareLabel}
          </button>

          <span role="status" className="sr-only">
            {shareStatus === 'copied'
              ? 'Link copiado!'
              : shareStatus === 'error'
                ? 'Não foi possível copiar o link.'
                : ''}
          </span>
        </div>

        <div aria-hidden="true" className="mx-1 my-3 flex flex-col gap-[5px]">
          <div className="h-[3px] w-[70%] rounded-[2px] bg-black/25" />
          <div className="h-[3px] w-full rounded-[2px] bg-black/25" />
          <div className="h-[3px] w-[55%] rounded-[2px] bg-black/25" />
        </div>

        <div className="flex items-center justify-between gap-[10px]">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Pokémon anterior"
            className="flex flex-1 items-center justify-center gap-[6px] rounded-[14px] bg-[linear-gradient(180deg,#2b2b28,#1B1B19)] px-2 py-3 text-[13px] font-bold text-white shadow-[0_3px_0_#000,inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform active:translate-y-[2px] active:shadow-[0_1px_0_#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            ◀ Anterior
          </button>

          <div aria-hidden="true" className="relative h-[46px] w-[46px] flex-none">
            <div className="absolute left-0 top-[33%] h-[34%] w-full rounded-[4px] bg-black" />
            <div className="absolute left-[33%] top-0 h-full w-[34%] rounded-[4px] bg-black" />
          </div>

          <button
            type="button"
            onClick={onNext}
            aria-label="Próximo Pokémon"
            className="flex flex-1 items-center justify-center gap-[6px] rounded-[14px] bg-[linear-gradient(180deg,#2b2b28,#1B1B19)] px-2 py-3 text-[13px] font-bold text-white shadow-[0_3px_0_#000,inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform active:translate-y-[2px] active:shadow-[0_1px_0_#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            Próximo ▶
          </button>
        </div>
      </div>
    </section>
  )
}
