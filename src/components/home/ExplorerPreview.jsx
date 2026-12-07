import { cn } from '../../lib/cn'
import { Search, Star } from '../common/Icons'

const FILTERS = ['Todos', 'Fogo', 'Água', 'Grama', 'Elétrico']

const CARDS = [
  { id: '0025', name: 'Pikachu', tone: 'bg-type-electric', highlight: true },
  { id: '0006', name: 'Charizard', tone: 'bg-type-fire' },
  { id: '0007', name: 'Squirtle', tone: 'bg-type-water' },
  { id: '0001', name: 'Bulbasaur', tone: 'bg-type-grass' },
]

function MiniCard({ id, name, tone, highlight = false }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border bg-ink-800/90 p-2.5',
        highlight ? 'border-brand-yellow/70 ring-1 ring-brand-yellow/40' : 'border-line',
      )}
    >
      <div
        aria-hidden="true"
        className={cn('absolute -right-3 -top-3 h-10 w-10 rounded-full opacity-25 blur-md', tone)}
      />
      <div className="flex items-center justify-between">
        <span className="font-screen text-sm leading-none text-muted">{id}</span>
        {highlight ? <Star className="h-3 w-3 text-brand-yellow" /> : null}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn('h-7 w-7 shrink-0 rounded-full border border-white/10', tone)}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold leading-none text-cream">{name}</p>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-2/3 rounded-full bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ExplorerPreview() {
  return (
    <div className="relative h-full overflow-hidden px-6 pt-5">
      <div aria-hidden="true" className="absolute inset-0 bg-radar bg-grid opacity-70" />
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-red/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 animate-scan bg-gradient-to-b from-transparent via-brand-blue/10 to-transparent motion-reduce:animate-none"
      />

      <div className="relative mx-auto w-full max-w-[21rem]">
        <div className="flex items-center gap-2 rounded-full border border-line bg-ink-800/90 px-3 py-2 shadow-lg backdrop-blur">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
          <span className="truncate text-xs text-muted">buscar por nome ou número…</span>
          <span className="ml-auto shrink-0 rounded-full bg-brand-yellow px-2 py-0.5 text-[10px] font-bold text-ink-950">
            18 tipos
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {FILTERS.map((filter, index) => (
            <span
              key={filter}
              className={cn(
                'rounded-full border px-2.5 py-1 text-[10px] font-semibold',
                index === 0
                  ? 'border-brand-yellow bg-brand-yellow text-ink-950'
                  : 'border-line bg-ink-800/80 text-muted',
              )}
            >
              {filter}
            </span>
          ))}
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {CARDS.map((card) => (
            <MiniCard key={card.id} {...card} />
          ))}
        </div>
      </div>
    </div>
  )
}
