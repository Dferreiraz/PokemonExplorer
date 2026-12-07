import { Link } from 'react-router'
import { cn } from '../../lib/cn'
import { ArrowRight, Check } from '../common/Icons'

export function ModeCard({ variant, eyebrow, title, description, features, cta, to, preview }) {
  const isPokedex = variant === 'pokedex'

  return (
    <Link
      to={to}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-4xl border shadow-explorer-card transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        isPokedex
          ? 'border-black/70 bg-pokedex-shell'
          : 'border-line bg-ink-800 hover:border-brand-blue/50',
      )}
    >
      <div
        className={cn(
          'relative h-72 overflow-hidden sm:h-80',
          isPokedex ? 'border-b border-black/30' : 'border-b border-line',
        )}
      >
        {preview}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
        <p
          className={cn(
            'text-2xs font-semibold uppercase tracking-[0.24em]',
            isPokedex ? 'text-brand-yellow' : 'text-brand-blue-light',
          )}
        >
          {eyebrow}
        </p>

        <h3 className="text-2xl font-extrabold tracking-tight text-cream sm:text-3xl">{title}</h3>

        <p
          className={cn(
            'text-sm leading-relaxed sm:text-base',
            isPokedex ? 'text-cream/80' : 'text-muted',
          )}
        >
          {description}
        </p>

        <ul className="mt-1 space-y-2.5">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-3 text-sm">
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                  isPokedex
                    ? 'bg-black/25 text-brand-yellow'
                    : 'bg-brand-blue/15 text-brand-blue-light',
                )}
                aria-hidden="true"
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className={isPokedex ? 'text-cream/90' : 'text-cream/85'}>{feature}</span>
            </li>
          ))}
        </ul>

        <span
          className={cn(
            'mt-auto inline-flex items-center justify-center gap-2 self-start rounded-full px-6 py-3 text-sm font-semibold tracking-tight transition duration-200 motion-reduce:transition-none',
            isPokedex
              ? 'border-2 border-black bg-cream text-brand-red-deep shadow-pokedex-button group-hover:bg-white group-active:translate-y-1 group-active:shadow-none'
              : 'bg-brand-yellow text-ink-950 shadow-button-yellow group-hover:bg-brand-yellow/90 group-active:translate-y-1 group-active:shadow-none',
          )}
        >
          {cta}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
        </span>
      </div>
    </Link>
  )
}
