import { cn } from '../../lib/cn'

const TONES = {
  pokedex: {
    badge: 'border-brand-red/40 bg-brand-red/10 text-brand-yellow',
    glow: 'bg-brand-red/15',
  },
  explorer: {
    badge: 'border-brand-blue/40 bg-brand-blue/10 text-brand-blue-light',
    glow: 'bg-brand-blue/15',
  },
  neutral: {
    badge: 'border-white/15 bg-white/5 text-muted',
    glow: 'bg-brand-yellow/10',
  },
}

export function PageShell({ eyebrow, title, description, tone = 'neutral', children, actions }) {
  const palette = TONES[tone]

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full blur-3xl',
          palette.glow,
        )}
      />

      <div className="relative mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="animate-fade-in-up motion-reduce:animate-none">
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-2xs font-semibold uppercase tracking-[0.2em]',
              palette.badge,
            )}
          >
            {eyebrow}
          </span>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
            {title}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{description}</p>

          {children ? <div className="mt-8">{children}</div> : null}

          {actions ? <div className="mt-10 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
      </div>
    </section>
  )
}
