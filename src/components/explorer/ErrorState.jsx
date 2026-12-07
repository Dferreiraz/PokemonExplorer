import { AlertTriangle, Refresh, WifiOff } from '../common/Icons'
import { cn } from '../../lib/cn'

export function ErrorState({ title, description, onRetry, compact = false }) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-4xl border border-brand-red/35 bg-brand-red/10 text-center',
        compact ? 'px-4 py-6' : 'px-6 py-12',
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-red/20 text-brand-red"
      >
        <AlertTriangle className="h-5 w-5" />
      </span>

      <h2 className="text-base font-semibold text-cream">{title}</h2>
      <p className="max-w-md text-sm leading-relaxed text-cream/75">{description}</p>

      <p className="flex items-center gap-1.5 text-2xs text-cream/55">
        <WifiOff aria-hidden="true" className="h-3.5 w-3.5" />
        Verifique sua conexão — os dados vêm da PokéAPI.
      </p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-brand-yellow/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
        >
          <Refresh aria-hidden="true" className="h-4 w-4" />
          Tentar novamente
        </button>
      ) : null}
    </div>
  )
}
