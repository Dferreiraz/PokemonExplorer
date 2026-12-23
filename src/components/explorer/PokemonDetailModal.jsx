import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Link as LinkIcon,
  Refresh,
  Search,
  Star,
} from '../common/Icons'
import { useCopyLink } from '../../hooks/useCopyLink'
import { usePokemonDetail } from '../../hooks/usePokemonDetail'
import { cn } from '../../lib/cn'
import { ModalHeader } from './ModalHeader'
import { PokemonAbilities } from './PokemonAbilities'
import { PokemonArtwork } from './PokemonArtwork'
import { PokemonArtworkGallery } from './PokemonArtworkGallery'
import { PokemonFacts } from './PokemonFacts'
import { PokemonStats } from './PokemonStats'

const TITLE_ID = 'pokemon-detail-title'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusable(panel) {
  if (!panel) return []
  return [...panel.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
    (element) => element.getClientRects().length > 0,
  )
}

export function PokemonDetailModal({
  pokemonId,
  entry,
  cachedDetail,
  prevEntry,
  nextEntry,
  isFavorite = false,
  onToggleFavorite,
  onClose,
  onPrev,
  onNext,
  onDetailLoaded,
}) {
  const { data: detail, error, status, retry } = usePokemonDetail(pokemonId, cachedDetail)
  const { status: shareStatus, copy } = useCopyLink()

  const panelRef = useRef(null)
  const closeButtonRef = useRef(null)
  const scrollRef = useRef(null)
  const prevButtonRef = useRef(null)
  const nextButtonRef = useRef(null)
  const previouslyFocused = useRef(null)
  const navAction = useRef(null)

  const number = detail?.number ?? entry?.number ?? String(pokemonId ?? '').padStart(4, '0')
  const isNotFound = error?.status === 404
  const title =
    detail?.displayName ??
    entry?.displayName ??
    (isNotFound
      ? 'Pokémon não encontrado'
      : status === 'error'
        ? 'Detalhes indisponíveis'
        : 'Carregando Pokémon…')

  // Bloqueia a rolagem do documento usando apenas utilitários Tailwind.
  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const htmlHadClass = html.classList.contains('overflow-hidden')
    const bodyHadClass = body.classList.contains('overflow-hidden')

    html.classList.add('overflow-hidden')
    body.classList.add('overflow-hidden')

    return () => {
      if (!htmlHadClass) html.classList.remove('overflow-hidden')
      if (!bodyHadClass) body.classList.remove('overflow-hidden')
    }
  }, [])

  // O conteúdo interno sempre começa no topo quando o Pokémon muda.
  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollTop = 0
  }, [pokemonId])

  // Foco inicial, isolamento do fundo e devolução ao gatilho.
  useEffect(() => {
    previouslyFocused.current = document.activeElement

    // O foco entra no diálogo antes de o fundo ser isolado.
    if (closeButtonRef.current) closeButtonRef.current.focus({ preventScroll: true })
    else panelRef.current?.focus({ preventScroll: true })

    const root = document.getElementById('root')
    let hadInert = false
    let previousInert = null
    let hadAriaHidden = false
    let previousAriaHidden = null

    if (root) {
      hadInert = root.hasAttribute('inert')
      previousInert = root.getAttribute('inert')
      hadAriaHidden = root.hasAttribute('aria-hidden')
      previousAriaHidden = root.getAttribute('aria-hidden')

      // `inert` bloqueia interação e remove o fundo da árvore de acessibilidade.
      // `aria-hidden` cobre navegadores sem suporte a `inert`.
      root.setAttribute('inert', '')
      root.setAttribute('aria-hidden', 'true')
    }

    return () => {
      // Restaura os atributos antes de devolver o foco ao fundo.
      if (root) {
        if (hadInert) root.setAttribute('inert', previousInert)
        else root.removeAttribute('inert')

        if (hadAriaHidden) root.setAttribute('aria-hidden', previousAriaHidden)
        else root.removeAttribute('aria-hidden')
      }

      const target = previouslyFocused.current
      const hadTrigger =
        Boolean(target) && target !== document.body && target !== document.documentElement

      if (hadTrigger && target.isConnected) {
        target.focus({ preventScroll: true })
      } else {
        // Sem gatilho (link direto) ou com o gatilho fora da tela, usa o
        // campo de busca como destino estável em vez de deixar o foco no body.
        document.getElementById('explorer-search')?.focus({ preventScroll: true })
      }
    }
  }, [])

  // Se o botão de navegação acionado desabilitar na borda, move o foco
  // para o botão vizinho em vez de deixá-lo cair no body. A checagem usa o
  // estado do próprio botão, que já reflete o novo Pokémon neste commit.
  useEffect(() => {
    const action = navAction.current
    if (!action) return

    navAction.current = null

    const panel = panelRef.current
    const actedButton = action === 'prev' ? prevButtonRef.current : nextButtonRef.current
    if (actedButton && !actedButton.disabled) return

    const neighbor = action === 'prev' ? nextButtonRef.current : prevButtonRef.current
    if (neighbor && !neighbor.disabled) neighbor.focus({ preventScroll: true })
    else panel?.focus({ preventScroll: true })
  }, [pokemonId])

  // Mantém o título da aba coerente enquanto o detalhe estiver aberto.
  useEffect(() => {
    if (!detail) return undefined

    const previousTitle = document.title
    document.title = `${detail.displayName} — Pokémon Explorer`

    return () => {
      document.title = previousTitle
    }
  }, [detail])

  // Propaga o detalhe carregado pelo modal para o card da grade, que pode
  // ter falhado antes. O callback é idempotente no Explorer.
  useEffect(() => {
    if (!detail || !pokemonId) return
    onDetailLoaded?.(pokemonId, detail)
  }, [detail, pokemonId, onDetailLoaded])

  // Escape fecha e Tab permanece dentro do diálogo.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab') return

      const panel = panelRef.current
      if (!panel) return

      const items = getFocusable(panel)
      if (items.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }

      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement

      if (!panel.contains(active)) {
        event.preventDefault()
        first.focus()
        return
      }

      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault()
        last.focus()
        return
      }

      if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) onClose()
  }

  // O backdrop é apenas uma superfície de clique; teclado usa Escape ou o
  // botão de fechar. O listener mantém a interação mouse e teclado explícitas
  // para a regra de acessibilidade, sem capturar teclas do diálogo.
  const handleBackdropKeyDown = (event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Escape') onClose()
  }

  const handleRetry = () => {
    // O botão de retry desmonta durante o loading; o diálogo é o destino estável.
    panelRef.current?.focus({ preventScroll: true })
    retry()
  }

  const handlePrev = () => {
    if (!prevEntry) return
    navAction.current = 'prev'
    onPrev()
  }

  const handleNext = () => {
    if (!nextEntry) return
    navAction.current = 'next'
    onNext()
  }

  const handleShare = () => copy(window.location.href)

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/80 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onClick={handleBackdropClick}
      onKeyDown={handleBackdropKeyDown}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={TITLE_ID}
        tabIndex={-1}
        className="relative flex max-h-[92dvh] w-full max-w-3xl animate-fade-in-up flex-col overflow-hidden rounded-t-4xl border border-line bg-ink-900 shadow-explorer-card motion-reduce:animate-none sm:max-h-[85dvh] sm:rounded-4xl"
      >
        <ModalHeader
          titleId={TITLE_ID}
          number={number}
          title={title}
          types={detail?.types ?? []}
          onClose={onClose}
          closeButtonRef={closeButtonRef}
        />

        {shareStatus !== 'idle' ? (
          <div
            role="status"
            className={cn(
              'pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold shadow-lg',
              shareStatus === 'copied' ? 'bg-brand-yellow text-ink-950' : 'bg-brand-red text-white',
            )}
          >
            {shareStatus === 'copied' ? 'Link copiado!' : 'Não foi possível copiar'}
          </div>
        ) : null}

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6"
        >
          {status === 'loading' ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col items-center gap-5 py-10 text-center"
            >
              <PokemonArtwork loading className="h-40 w-40" />
              <p className="text-sm text-muted">Carregando detalhes de #{number}…</p>
            </div>
          ) : status === 'error' ? (
            isNotFound ? (
              <div
                role="alert"
                className="flex flex-col items-center gap-3 rounded-3xl border border-brand-red/35 bg-brand-red/10 px-5 py-10 text-center"
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-red/20 text-brand-red"
                >
                  <Search className="h-5 w-5" />
                </span>

                <h3 className="text-base font-semibold text-cream">Não encontramos esse Pokémon</h3>
                <p className="max-w-md text-sm leading-relaxed text-cream/75">
                  O número #{number} não existe na Pokédex nacional. O link pode estar incorreto.
                </p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-brand-yellow/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
                >
                  Voltar ao Explorer
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-6 text-center">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-red/20 text-brand-red"
                >
                  <AlertTriangle className="h-5 w-5" />
                </span>

                <div role="alert" className="flex flex-col items-center gap-2">
                  <h3 className="text-base font-semibold text-cream">
                    Não foi possível carregar os detalhes
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-cream/75">
                    {error?.message ??
                      'A comunicação com a PokéAPI falhou. Verifique sua conexão e tente novamente.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-brand-yellow/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
                >
                  <Refresh aria-hidden="true" className="h-4 w-4" />
                  Tentar novamente
                </button>
              </div>
            )
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite?.(detail.id)}
                  aria-pressed={isFavorite}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 motion-reduce:transition-none',
                    isFavorite
                      ? 'border-brand-yellow/70 bg-brand-yellow/15 text-brand-yellow'
                      : 'border-line bg-ink-900/70 text-muted hover:border-cream/25 hover:text-cream',
                  )}
                >
                  <Star
                    aria-hidden="true"
                    className={cn('h-4 w-4', isFavorite && 'fill-current')}
                  />
                  {isFavorite ? 'Favoritado' : 'Favoritar'}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-ink-900/70 px-3.5 py-2 text-xs font-semibold text-muted transition hover:border-cream/25 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 motion-reduce:transition-none"
                >
                  <LinkIcon aria-hidden="true" className="h-4 w-4" />
                  Copiar link
                </button>
              </div>

              <PokemonArtworkGallery
                pokemonId={detail.id}
                name={detail.displayName}
                sprites={detail.sprites}
                primaryType={detail.primaryType}
              />

              <PokemonFacts heightMeters={detail.heightMeters} weightKg={detail.weightKg} />
              <PokemonStats stats={detail.stats} />
              <PokemonAbilities abilities={detail.abilities} />

              <p role="status" className="sr-only">
                Exibindo detalhes de {detail.displayName}.
              </p>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-line/70 px-4 py-3 sm:px-6">
          <button
            ref={prevButtonRef}
            type="button"
            onClick={handlePrev}
            disabled={!prevEntry}
            aria-label={prevEntry ? `Ver ${prevEntry.displayName}` : 'Nenhum Pokémon anterior'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-ink-900/70 px-3 py-2 text-sm font-semibold text-cream transition hover:border-cream/25 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-ink-900/70 motion-reduce:transition-none"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span className="hidden max-w-32 truncate sm:inline">
              {prevEntry?.displayName ?? 'Anterior'}
            </span>
          </button>

          <button
            ref={nextButtonRef}
            type="button"
            onClick={handleNext}
            disabled={!nextEntry}
            aria-label={nextEntry ? `Ver ${nextEntry.displayName}` : 'Nenhum próximo Pokémon'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line bg-ink-900/70 px-3 py-2 text-sm font-semibold text-cream transition hover:border-cream/25 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-ink-900/70 motion-reduce:transition-none"
          >
            <span className="hidden max-w-32 truncate sm:inline">
              {nextEntry?.displayName ?? 'Próximo'}
            </span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
