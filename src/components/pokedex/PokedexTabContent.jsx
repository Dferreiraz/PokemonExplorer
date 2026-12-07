import { formatPokemonName } from '../../api'
import { cn } from '../../lib/cn'
import { pokedexTypeClass, statWidthClass } from '../../lib/pokedexStyles'

const STAT_LABELS = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

function TabTitle({ children }) {
  return (
    <h3 className="m-0 mb-3 font-display text-[13px] tracking-[0.5px] text-brand-red-dark">
      {children}
    </h3>
  )
}

function TypeChip({ type, size = 'md' }) {
  return (
    <span
      className={cn(
        'rounded-full font-bold capitalize text-white',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[12px]',
        pokedexTypeClass(type),
      )}
    >
      {type}
    </span>
  )
}

function spriteUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
}

function InfoTab({ entry }) {
  const { pokemon, species } = entry

  return (
    <div>
      <TabTitle>INFORMAÇÕES</TabTitle>
      <dl className="m-0 grid grid-cols-2 gap-[10px] text-[14px]">
        <div>
          <dt className="mb-[2px] text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Nome
          </dt>
          <dd className="m-0 font-semibold capitalize">{pokemon.displayName}</dd>
        </div>
        <div>
          <dt className="mb-[2px] text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Número
          </dt>
          <dd className="m-0 font-semibold">#{String(pokemon.id).padStart(3, '0')}</dd>
        </div>
        <div>
          <dt className="mb-[2px] text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Categoria
          </dt>
          <dd className="m-0 font-semibold capitalize">{species.genus}</dd>
        </div>
        <div>
          <dt className="mb-[2px] text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Altura / Peso
          </dt>
          <dd className="m-0 font-semibold">
            {pokemon.heightMeters != null ? pokemon.heightMeters.toFixed(1) : '—'} m /{' '}
            {pokemon.weightKg != null ? pokemon.weightKg.toFixed(1) : '—'} kg
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="mb-[2px] text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Descrição
          </dt>
          <dd className="m-0 text-[14px] leading-[1.6] text-[#46453F]">{species.flavorText}</dd>
        </div>
      </dl>
    </div>
  )
}

function StatsTab({ pokemon }) {
  return (
    <div>
      <TabTitle>ESTATÍSTICAS</TabTitle>
      <div className="space-y-3">
        {pokemon.stats.map((stat) => (
          <div key={stat.name} className="flex items-center gap-[10px]">
            <span className="w-[86px] flex-none text-[12px] font-bold uppercase text-[#46453F] sm:w-[120px]">
              {STAT_LABELS[stat.name] ?? stat.name}
            </span>
            <div className="h-[14px] flex-1 overflow-hidden rounded-full bg-[#D9D8CF]">
              <div
                className={cn(
                  'h-full rounded-full bg-gradient-to-r from-[#237339] to-[#3FAE55] transition-all duration-1000 ease-out motion-reduce:transition-none',
                  statWidthClass(stat.value),
                )}
              />
            </div>
            <span className="w-[34px] flex-none text-right font-screen text-[18px]">
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function EvolutionTab({ evolution }) {
  return (
    <div>
      <TabTitle>LINHA EVOLUTIVA</TabTitle>
      {evolution.evolutions.length > 0 ? (
        <div className="max-h-[280px] space-y-2 overflow-y-auto pr-2">
          {evolution.evolutions.map((evo, index) => (
            <div
              key={`${evo.id}-${index}`}
              className="flex items-center gap-3 rounded-lg border border-screen-line bg-screen p-2"
            >
              <img
                src={spriteUrl(evolution.baseId)}
                alt={evolution.baseName}
                loading="lazy"
                decoding="async"
                className="h-12 w-12 flex-none rounded-lg bg-white object-contain"
              />
              <span aria-hidden="true" className="flex-none text-lg font-bold text-brand-red">
                →
              </span>
              <img
                src={spriteUrl(evo.id)}
                alt={evo.name}
                loading="lazy"
                decoding="async"
                className="h-12 w-12 flex-none rounded-lg bg-white object-contain"
              />
              <div className="min-w-0 flex-1">
                <p className="m-0 text-[13px] font-bold capitalize text-black">
                  {formatPokemonName(evo.name)}
                </p>
                {evo.condition ? (
                  <p className="m-0 truncate text-[10px] italic text-[#46453F]">
                    {evo.condition}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[14px] text-[#46453F]">Sem dados de evolução disponíveis.</p>
      )}
    </div>
  )
}

function VariationsTab({ variations }) {
  return (
    <div>
      <TabTitle>VARIAÇÕES</TabTitle>
      {variations.length > 0 ? (
        <div className="max-h-[320px] space-y-3 overflow-y-auto pr-2">
          {variations.map((variation) => (
            <div
              key={variation.id}
              className="flex items-center gap-3 rounded-xl border border-screen-line bg-screen p-3 transition-shadow hover:shadow-md"
            >
              <img
                src={variation.sprite || spriteUrl(variation.id)}
                alt={variation.name}
                loading="lazy"
                decoding="async"
                className="h-16 w-16 flex-none rounded-lg bg-white object-contain"
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <p className="m-0 text-[14px] font-bold capitalize text-black">
                    {formatPokemonName(variation.name)}
                  </p>
                  <span className="rounded-full bg-brand-yellow px-2 py-0.5 text-[10px] font-bold uppercase text-black">
                    {variation.variationType}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {variation.types.map((type) => (
                    <TypeChip key={type} type={type} size="sm" />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-[14px] text-[#46453F]">
          Este Pokémon não possui variações registradas.
        </p>
      )}
    </div>
  )
}

function AbilitiesTab({ abilities }) {
  return (
    <div>
      <TabTitle>HABILIDADES</TabTitle>
      {abilities.length > 0 ? (
        <div className="space-y-2">
          {abilities.map((ability, index) => (
            <div
              key={`${ability.name}-${index}`}
              className="rounded-xl border border-screen-line bg-screen p-3"
            >
              <h4 className="m-0 flex items-center gap-2 text-[14px] capitalize text-brand-red-dark">
                {ability.name}
                {ability.isHidden ? (
                  <span className="rounded-full bg-[#265D8F] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    Oculta
                  </span>
                ) : null}
              </h4>
              <p className="m-0 mt-1 text-[13px] leading-[1.5] text-[#46453F]">
                {ability.effect}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[14px] text-[#46453F]">Sem habilidades registradas.</p>
      )}
    </div>
  )
}

function HabitatTab({ entry }) {
  const { species, relations } = entry

  return (
    <div>
      <TabTitle>HABITAT &amp; DETALHES</TabTitle>
      <div className="mb-4 grid grid-cols-2 gap-3 text-[13px]">
        <div>
          <h4 className="m-0 mb-1 text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Habitat
          </h4>
          <p className="m-0 font-semibold capitalize">{species.habitat}</p>
        </div>
        <div>
          <h4 className="m-0 mb-1 text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Geração
          </h4>
          <p className="m-0 font-semibold capitalize">{species.generationLabel}</p>
        </div>
        <div>
          <h4 className="m-0 mb-1 text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Taxa de Captura
          </h4>
          <p className="m-0 font-semibold">{species.captureRate}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <h4 className="m-0 mb-2 text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Fraquezas
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {relations.weak.length > 0 ? (
              relations.weak.map((type) => <TypeChip key={type} type={type} size="sm" />)
            ) : (
              <p className="m-0 text-[12px] text-[#46453F]">Nenhuma fraqueza notável.</p>
            )}
          </div>
        </div>
        <div>
          <h4 className="m-0 mb-2 text-[11px] font-bold uppercase tracking-[0.4px] text-[#46453F]">
            Resistências
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {relations.resist.length > 0 ? (
              relations.resist.map((type) => <TypeChip key={type} type={type} size="sm" />)
            ) : (
              <p className="m-0 text-[12px] text-[#46453F]">Nenhuma resistência notável.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function PokedexTabContent({ tab, entry }) {
  switch (tab) {
    case 'stats':
      return <StatsTab pokemon={entry.pokemon} />
    case 'evo':
      return <EvolutionTab evolution={entry.evolution} />
    case 'variations':
      return <VariationsTab variations={entry.variations} />
    case 'abilities':
      return <AbilitiesTab abilities={entry.abilities} />
    case 'habitat':
      return <HabitatTab entry={entry} />
    case 'info':
    default:
      return <InfoTab entry={entry} />
  }
}
