const STATS = [
  { value: '1025', label: 'Pokémon catalogados' },
  { value: '18', label: 'Tipos elementais' },
  { value: '9', label: 'Gerações' },
]

export function StatsStrip() {
  return (
    <section
      aria-label="Números do projeto"
      className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
    >
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/70 px-6 py-8 backdrop-blur sm:px-10">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-fade-line" />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-fade-line opacity-60"
        />

        <dl className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3 sm:divide-x sm:divide-white/10">
          {STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-2">
              <dt className="order-2 text-2xs font-semibold uppercase tracking-[0.2em] text-muted">
                {stat.label}
              </dt>
              <dd className="order-1 font-screen text-5xl leading-none text-cream">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
