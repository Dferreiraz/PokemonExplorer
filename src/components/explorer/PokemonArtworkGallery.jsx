import { useState } from 'react'
import { Sparkles } from '../common/Icons'
import { cn } from '../../lib/cn'
import { getSpriteOptions } from '../../lib/pokemonDetailView'
import { getTypeStyle } from '../../lib/typeStyles'
import { PokemonArtwork } from './PokemonArtwork'

const DEFAULT_VIEW = 'artwork'

/**
 * Arte em destaque com alternância entre as imagens que a PokéAPI já
 * devolveu. A seleção pertence ao Pokémon atual: ao navegar para outro
 * registro, a arte oficial volta a ser a opção ativa. Se uma imagem falhar,
 * a próxima disponível assume o lugar automaticamente e a troca é anunciada
 * por uma região viva; a escolha manual do usuário não gera anúncio.
 */
export function PokemonArtworkGallery({ pokemonId, name, sprites, primaryType = 'normal' }) {
  const options = getSpriteOptions(sprites)
  const [selection, setSelection] = useState({ id: pokemonId, key: DEFAULT_VIEW })
  const [failures, setFailures] = useState({})
  const [announcement, setAnnouncement] = useState({ id: null, message: '' })

  const failedKeys = failures[pokemonId] ?? []
  const available = options.filter((option) => !failedKeys.includes(option.key))
  const requestedKey = selection.id === pokemonId ? selection.key : DEFAULT_VIEW
  const active = available.find((option) => option.key === requestedKey) ?? available[0] ?? null
  const shinyOption = available.find((option) => option.key === 'shiny') ?? null
  const isShinyActive = active?.key === 'shiny'
  // A mensagem pertence ao Pokémon atual; ao navegar, a região volta a ficar
  // vazia em vez de manter um anúncio antigo no DOM.
  const announcementText = announcement.id === pokemonId ? announcement.message : ''
  const style = getTypeStyle(primaryType)

  const handleImageError = () => {
    if (!active) return

    const remaining = available.filter((option) => option.key !== active.key)

    setFailures((previous) => {
      const current = previous[pokemonId] ?? []
      if (current.includes(active.key)) return previous
      return { ...previous, [pokemonId]: [...current, active.key] }
    })

    // Apenas a troca automática (falha de carregamento) é anunciada. A escolha
    // manual já é comunicada pelo `aria-pressed` dos botões da galeria.
    setAnnouncement({
      id: pokemonId,
      message:
        remaining.length > 0
          ? `${active.label} indisponível. Exibindo ${remaining[0].label}.`
          : `Nenhuma imagem disponível para ${name}.`,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative flex min-h-52 items-center justify-center overflow-hidden rounded-3xl border border-line bg-ink-950/60 px-4 py-6 sm:min-h-64">
        <div
          aria-hidden="true"
          className={cn('pointer-events-none absolute h-56 w-56 rounded-full blur-3xl', style.glow)}
        />

        <PokemonArtwork
          image={active?.image ?? null}
          name={name}
          alt={active ? `${active.label} de ${name}` : undefined}
          loadingAttr="eager"
          onError={handleImageError}
          className="relative h-44 w-44 sm:h-52 sm:w-52"
          imageClassName="drop-shadow-[0_24px_36px_rgba(0,0,0,0.55)]"
        />
      </div>

      {available.length > 1 ? (
        <div
          role="group"
          aria-label="Escolher imagem do Pokémon"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {available.map((option) => {
            const isActive = option.key === active?.key

            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={isActive}
                aria-label={option.label}
                onClick={() => {
                  setSelection({ id: pokemonId, key: option.key })
                  setAnnouncement({ id: pokemonId, message: '' })
                }}
                className={cn(
                  'inline-flex min-h-11 items-center justify-center rounded-full border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 motion-reduce:transition-none',
                  isActive
                    ? 'border-brand-yellow bg-brand-yellow text-ink-950'
                    : 'border-line bg-ink-900/70 text-muted hover:border-cream/25 hover:text-cream',
                )}
              >
                {option.shortLabel}
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => {
            setSelection({ id: pokemonId, key: isShinyActive ? DEFAULT_VIEW : 'shiny' })
            setAnnouncement({ id: pokemonId, message: '' })
          }}
          aria-pressed={isShinyActive}
          disabled={!shinyOption}
          title={shinyOption ? undefined : 'Este Pokémon não possui sprite shiny'}
          className={cn(
            'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none',
            isShinyActive
              ? 'border-brand-yellow bg-brand-yellow/15 text-brand-yellow'
              : 'border-line bg-ink-900/70 text-muted hover:border-cream/25 hover:text-cream',
          )}
        >
          <Sparkles aria-hidden="true" className="h-4 w-4" />
          {isShinyActive ? 'Ver versão padrão' : 'Ver versão shiny'}
        </button>
      </div>

      <p role="status" className="sr-only">
        {announcementText}
      </p>
    </div>
  )
}
