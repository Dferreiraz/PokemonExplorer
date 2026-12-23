/** Habilidades na ordem canônica da API, com destaque para a oculta. */
export function PokemonAbilities({ abilities = [] }) {
  return (
    <section
      aria-labelledby="pokemon-abilities-title"
      className="rounded-3xl border border-line/70 bg-ink-950/50 px-4 py-4 sm:px-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3
          id="pokemon-abilities-title"
          className="text-2xs font-semibold uppercase tracking-[0.16em] text-muted"
        >
          Habilidades
        </h3>
        {abilities.length > 0 ? (
          <p className="text-2xs text-muted">
            {abilities.length} {abilities.length === 1 ? 'habilidade' : 'habilidades'}
          </p>
        ) : null}
      </div>

      {abilities.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Habilidades indisponíveis para este Pokémon.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {abilities.map((ability) => (
            <li
              key={ability.name}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line/60 bg-ink-900/60 px-3.5 py-2.5"
            >
              <span
                className="text-sm font-semibold tracking-tight text-cream"
                title={ability.name}
              >
                {ability.displayName}
              </span>

              {ability.isHidden ? (
                <span className="inline-flex items-center rounded-full border border-brand-blue/45 bg-brand-blue/15 px-2.5 py-0.5 text-2xs font-semibold uppercase tracking-[0.14em] text-brand-blue-light">
                  Oculta
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
