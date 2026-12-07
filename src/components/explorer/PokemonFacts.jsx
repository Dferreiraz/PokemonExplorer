import { formatHeight, formatWeight } from '../../lib/pokemonDetailView'

const FACT_CARD_CLASS =
  'rounded-2xl border border-line/70 bg-ink-950/50 px-3.5 py-3 sm:px-4 sm:py-3.5'

/** Altura e peso já convertidos para metros e quilogramas. */
export function PokemonFacts({ heightMeters, weightKg }) {
  const facts = [
    { key: 'height', label: 'Altura', value: formatHeight(heightMeters) },
    { key: 'weight', label: 'Peso', value: formatWeight(weightKg) },
  ]

  return (
    <section aria-labelledby="pokemon-facts-title">
      <h3
        id="pokemon-facts-title"
        className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted"
      >
        Características
      </h3>

      <dl className="mt-2.5 grid grid-cols-2 gap-3">
        {facts.map((fact) => (
          <div key={fact.key} className={FACT_CARD_CLASS}>
            <dt className="text-2xs uppercase tracking-[0.14em] text-muted">{fact.label}</dt>
            <dd className="mt-1 text-lg font-semibold tracking-tight text-cream">
              {fact.value ?? <span className="text-sm font-normal text-muted">Não disponível</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
