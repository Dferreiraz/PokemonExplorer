import { cn } from '../../lib/cn'
import { getStatBarClass, STAT_MAX } from '../../lib/pokemonDetailView'

/**
 * As barras são decorativas: o valor numérico e a escala máxima ficam em
 * texto, então leitores de tela recebem a mesma informação sem depender
 * da largura do indicador.
 */
export function PokemonStats({ stats = [] }) {
  return (
    <section
      aria-labelledby="pokemon-stats-title"
      className="rounded-3xl border border-line/70 bg-ink-950/50 px-4 py-4 sm:px-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3
          id="pokemon-stats-title"
          className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted"
        >
          Estatísticas-base
        </h3>
        <p className="text-2xs text-muted">Escala 0–{STAT_MAX}</p>
      </div>

      {stats.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Estatísticas indisponíveis para este Pokémon.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line/50">
          {stats.map((stat) => (
            <li
              key={stat.name}
              className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.75rem] items-center gap-3 py-2 sm:grid-cols-[8.5rem_minmax(0,1fr)_3rem]"
            >
              <span className="truncate text-xs text-cream/80">{stat.label}</span>

              <span
                aria-hidden="true"
                className="block h-2 overflow-hidden rounded-full bg-ink-700/70"
              >
                <span
                  className={cn(
                    'block h-full rounded-full bg-gradient-to-r from-brand-yellow-deep to-brand-yellow',
                    getStatBarClass(stat.value),
                  )}
                />
              </span>

              <span className="text-right font-screen text-base leading-none text-cream">
                {stat.value}
                <span className="sr-only"> de {STAT_MAX}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
