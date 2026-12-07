import explorerImage from '../../assets/explorer-art.svg'

export function Explorer({ totalSpecies, totalTypes }) {
  return (
    <section className="relative flex flex-col items-center gap-10 py-16 md:flex-row md:gap-16 md:py-24">
      {/* linha divisória inferior, igual ao ::after do Hero */}
      <div className="absolute bottom-0 left-1/2 w-screen -translate-x-1/2 border-b border-white/10" />

      {/* glow decorativo de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
      />

      {/* arte com moldura clara + sombra, espelhando o Hero */}
      <div className="relative flex-shrink-0 rounded-2xl bg-white/90 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        <img
          src={explorerImage}
          alt="Explorar Pokémon"
          className="h-[300px] w-[260px] rounded-xl object-cover md:h-[380px] md:w-[320px]"
        />
      </div>

      {/* conteúdo */}
      <div className="relative z-10 flex flex-1 flex-col items-center text-center md:items-start md:text-left">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/50 bg-blue-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.25em] text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.35)]">
          Modo Explorer
        </span>

        <h1 className="mb-5 max-w-[520px] text-4xl font-extrabold leading-[1.1] text-white md:text-5xl">
          Encontre qualquer <span className="text-[#ef4444]">Pokémon</span> em segundos.
        </h1>

        <p className="mb-8 max-w-[520px] text-base leading-relaxed text-slate-400">
          Pesquise por nome ou número, combine com os 18 tipos elementais e
          carregue a Pokédex completa aos poucos. Os dados vêm ao vivo da PokéAPI.
        </p>

        <div className="mb-12 flex flex-wrap justify-center gap-3 md:justify-start">
          <a
            href="#grid"
            className="inline-block rounded-lg bg-[#ef4444] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/30 transition hover:-translate-y-0.5 hover:bg-[#f05252]"
          >
            Explorar agora
          </a>
          <a
            href="https://pokeapi.co"
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-lg border border-white/15 bg-slate-800/60 px-7 py-3.5 text-sm font-bold text-slate-200 transition hover:-translate-y-0.5 hover:bg-slate-700/60"
          >
            PokéAPI
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-8 md:gap-12">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              Espécies
            </span>
            <span className="text-2xl font-extrabold text-[#facc15] md:text-3xl">
              {totalSpecies > 0 ? totalSpecies.toLocaleString('pt-BR') : '—'}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              Tipos
            </span>
            <span className="text-2xl font-extrabold text-[#facc15] md:text-3xl">
              {totalTypes > 0 ? totalTypes : '—'}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              Fonte
            </span>
            <span className="text-xl font-extrabold text-[#60a5fa] md:text-2xl">
              PokéAPI
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}