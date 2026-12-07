import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import { AlertTriangle, Home, Refresh } from './Icons'

/**
 * Fallback compartilhado pelos Error Boundaries.
 *
 * O foco vai para o título assim que o fallback aparece, para que usuários de
 * teclado e leitores de tela saiam do componente que falhou. Nenhuma mensagem
 * técnica ou stack trace é exibida.
 */
export function ErrorFallback({ onRetry, scope = 'esta área', level = 1 }) {
  const titleId = useId()
  const headingRef = useRef(null)
  const Heading = level === 1 ? 'h1' : 'h2'

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      role="alert"
      aria-labelledby={titleId}
      className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-brand-red/10 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-2xl rounded-4xl border border-brand-red/35 bg-ink-900/70 p-6 shadow-explorer-card sm:p-10">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-red/20 text-brand-red"
        >
          <AlertTriangle className="h-5 w-5" />
        </span>

        <span className="mt-5 inline-flex items-center rounded-full border border-brand-red/40 bg-brand-red/10 px-3 py-1 text-2xs font-semibold uppercase tracking-[0.2em] text-brand-yellow">
          Erro inesperado
        </span>

        <Heading
          ref={headingRef}
          id={titleId}
          tabIndex={-1}
          className="mt-4 rounded text-2xl font-extrabold tracking-tight text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 sm:text-3xl"
        >
          Não foi possível exibir {scope}.
        </Heading>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Ocorreu um erro inesperado enquanto esta parte da aplicação era montada. Você pode
          tentar novamente ou voltar ao início para continuar navegando.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand-yellow px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-brand-yellow/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 motion-reduce:transition-none"
          >
            <Refresh aria-hidden="true" className="h-4 w-4" />
            Tentar novamente
          </button>

          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white/5 px-5 py-2.5 text-sm font-semibold text-cream transition hover:border-cream/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 motion-reduce:transition-none"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            Voltar ao início
          </Link>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          Se o problema continuar, atualize a página para recomeçar.
        </p>
      </div>
    </section>
  )
}
