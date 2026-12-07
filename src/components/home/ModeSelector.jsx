import { ModeCard } from './ModeCard'
import { PokedexPreview } from './PokedexPreview'
import { ExplorerPreview } from './ExplorerPreview'

export function ModeSelector() {
  return (
    <section
      aria-labelledby="modos-titulo"
      className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.24em] text-brand-yellow">
            Escolha sua lente
          </p>
          <h2
            id="modos-titulo"
            className="mt-3 text-2xl font-extrabold tracking-tight text-cream sm:text-3xl"
          >
            Duas experiências, um só dispositivo.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          A mesma base de dados, dois jeitos de navegar. Você pode alternar entre as modalidades a
          qualquer momento.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ModeCard
          variant="pokedex"
          eyebrow="Modo retrô"
          title="Pokédex Retrô"
          description="A experiência clássica de gabinete, com fichas completas, estatísticas, evoluções e variações de cada Pokémon."
          features={[
            'Fichas completas em seis abas',
            'Estatísticas, habilidades e habitat',
            'Navegação sequencial pelo arquivo',
          ]}
          cta="Acessar Pokédex"
          to="/pokedex/1"
          preview={<PokedexPreview />}
        />

        <ModeCard
          variant="explorer"
          eyebrow="Modo Explorer"
          title="Explorer Moderno"
          description="Uma galeria de campo para buscar, filtrar e descobrir Pokémon em poucos segundos, com visualização rápida."
          features={[
            'Busca por nome e número',
            'Filtro pelos 18 tipos elementais',
            'Grade responsiva com visualização rápida',
          ]}
          cta="Explorar Pokémon"
          to="/explorer"
          preview={<ExplorerPreview />}
        />
      </div>
    </section>
  )
}
