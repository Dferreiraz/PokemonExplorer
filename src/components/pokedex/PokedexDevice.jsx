import { useRef } from 'react'
import { cn } from '../../lib/cn'
import { pokedexTypeClass } from '../../lib/pokedexStyles'
import { PokedexTabContent } from './PokedexTabContent'

const TABS = [
  { id: 'info', label: 'Informações', icon: '📋' },
  { id: 'stats', label: 'Estatísticas', icon: '⚔️' },
  { id: 'evo', label: 'Evoluções', icon: '🧬' },
  { id: 'variations', label: 'Variações', icon: '✨' },
  { id: 'abilities', label: 'Habilidades', icon: '💪' },
  { id: 'habitat', label: 'Habitat', icon: '🌎' },
]

function DeviceHinge() {
  const screw =
    'h-[14px] w-[14px] rounded-full border-2 border-[#0a0a0a] bg-[radial-gradient(circle_at_35%_30%,#555_0%,#1a1a1a_70%)]'

  return (
    <div
      aria-hidden="true"
      className="relative z-[3] flex h-[26px] w-full flex-none items-center justify-between bg-[linear-gradient(180deg,#701509,#A81F0E_50%,#701509)] px-[22px] lg:h-auto lg:w-[26px] lg:flex-col lg:justify-between lg:bg-[linear-gradient(90deg,#701509,#A81F0E_50%,#701509)] lg:px-0 lg:py-[22px]"
    >
      <span className={screw} />
      <span className={screw} />
    </div>
  )
}

function DeviceLights() {
  return (
    <div className="mb-[14px] flex items-center gap-[10px] pl-1">
      <div
        aria-hidden="true"
        className="relative h-[52px] w-[52px] flex-none animate-pokedex-lens rounded-full border-4 border-cream bg-[radial-gradient(circle_at_32%_28%,#cdeeff_0%,#79B7EE_30%,#3E82C4_60%,#265D8F_100%)] motion-reduce:animate-none"
      >
        <div className="absolute left-[20%] top-[15%] h-[22%] w-[30%] rounded-full bg-white/85 blur-[1px]" />
      </div>

      <div aria-hidden="true" className="ml-0.5 flex gap-2">
        <span className="h-[10px] w-[10px] rounded-full border-2 border-black/35 bg-[#FF6B4A] shadow-[0_0_6px_1px_#FF6B4A]" />
        <span className="h-[10px] w-[10px] animate-blink rounded-full border-2 border-black/35 bg-[#FFD93D] shadow-[0_0_6px_1px_#FFD93D] motion-reduce:animate-none" />
        <span className="h-[10px] w-[10px] rounded-full border-2 border-black/35 bg-[#3FAE55] shadow-[0_0_6px_1px_#3FAE55]" />
      </div>
    </div>
  )
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-[10px] border border-screen-line bg-white/55 p-2 text-center">
      <span className="block text-[10px] font-bold uppercase tracking-[0.5px] text-[#46453F]">
        {label}
      </span>
      <strong className="font-screen text-[20px] text-screen-ink">{value}</strong>
    </div>
  )
}

function DeviceLeftPanel({ entry, onPrev, onNext }) {
  const { pokemon, species } = entry
  const artwork = pokemon.sprites.artwork || pokemon.sprites.default
  const height = pokemon.heightMeters != null ? `${pokemon.heightMeters.toFixed(1)} m` : '—'
  const weight = pokemon.weightKg != null ? `${pokemon.weightKg.toFixed(1)} kg` : '—'

  return (
    <section
      aria-label={`Ficha de ${pokemon.displayName}`}
      className="relative z-[2] min-w-0 flex-none rounded-t-[26px] rounded-b-[8px] bg-pokedex-shell p-[18px] lg:flex-[1.05] lg:rounded-l-[26px] lg:rounded-r-[8px]"
    >
      <DeviceLights />

      <div className="relative rounded-[16px] border-[10px] border-black bg-screen bg-pokedex-screen p-[14px] shadow-[inset_0_0_0_3px_rgba(0,0,0,0.15),inset_0_0_30px_rgba(0,0,0,0.08)]">
        <div className="mb-[2px] flex items-baseline justify-between font-screen text-[22px] text-screen-ink">
          <span>№ {String(pokemon.id).padStart(3, '0')}</span>
          <span>{species.generation ? `GEN ${species.generation.toUpperCase()}` : 'GEN —'}</span>
        </div>

        <h2 className="m-0 mb-2 text-[clamp(20px,2.4vw,26px)] font-bold capitalize text-black">
          {pokemon.displayName}
        </h2>

        <div className="relative mb-[10px] flex h-[min(38vw,240px)] items-center justify-center overflow-hidden rounded-[8px] border-2 border-screen-line bg-[linear-gradient(180deg,#ffffff,#E9F1E6)]">
          {artwork ? (
            <img
              key={artwork}
              src={artwork}
              alt={`Arte oficial de ${pokemon.displayName}`}
              className="max-h-[85%] max-w-[80%] animate-pokedex-fade-in object-contain drop-shadow-[0_8px_8px_rgba(0,0,0,0.25)] motion-reduce:animate-none"
            />
          ) : (
            <span className="font-screen text-lg text-screen-ink">Imagem indisponível</span>
          )}
        </div>

        <div className="mb-[10px] flex flex-wrap gap-2">
          {pokemon.types.map((type) => (
            <span
              key={type}
              className={cn(
                'rounded-full px-[14px] py-[5px] text-[12px] font-bold uppercase tracking-[0.4px] text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.2),0_2px_3px_rgba(0,0,0,0.25)]',
                pokedexTypeClass(type),
              )}
            >
              {type}
            </span>
          ))}
        </div>

        <div className="mb-2 grid grid-cols-3 gap-2">
          <MetricCard label="Altura" value={height} />
          <MetricCard label="Peso" value={weight} />
          <MetricCard label="Exp. Base" value={pokemon.baseExperience ?? '—'} />
        </div>

        <div aria-hidden="true" className="mx-1 my-3 flex flex-col gap-[5px]">
          <div className="h-[3px] w-[70%] rounded-[2px] bg-black/25" />
          <div className="h-[3px] w-full rounded-[2px] bg-black/25" />
          <div className="h-[3px] w-[55%] rounded-[2px] bg-black/25" />
        </div>

        <div className="flex items-center justify-between gap-[10px]">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Pokémon anterior"
            className="flex flex-1 items-center justify-center gap-[6px] rounded-[14px] bg-[linear-gradient(180deg,#2b2b28,#1B1B19)] px-2 py-3 text-[13px] font-bold text-white shadow-[0_3px_0_#000,inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform active:translate-y-[2px] active:shadow-[0_1px_0_#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            ◀ Anterior
          </button>

          <div aria-hidden="true" className="relative h-[46px] w-[46px] flex-none">
            <div className="absolute left-0 top-[33%] h-[34%] w-full rounded-[4px] bg-black" />
            <div className="absolute left-[33%] top-0 h-full w-[34%] rounded-[4px] bg-black" />
          </div>

          <button
            type="button"
            onClick={onNext}
            aria-label="Próximo Pokémon"
            className="flex flex-1 items-center justify-center gap-[6px] rounded-[14px] bg-[linear-gradient(180deg,#2b2b28,#1B1B19)] px-2 py-3 text-[13px] font-bold text-white shadow-[0_3px_0_#000,inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform active:translate-y-[2px] active:shadow-[0_1px_0_#000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            Próximo ▶
          </button>
        </div>
      </div>
    </section>
  )
}

function DeviceRightPanel({ entry, activeTab, onTabChange }) {
  const tabRefs = useRef([])

  const handleTabKeyDown = (event) => {
    const currentIndex = TABS.findIndex((tab) => tab.id === activeTab)
    let nextIndex = null

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % TABS.length
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + TABS.length) % TABS.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = TABS.length - 1
    }

    if (nextIndex === null) return

    event.preventDefault()
    onTabChange(TABS[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <section
      aria-label="Painel de dados da Pokédex"
      className="relative z-[1] min-w-0 flex-none rounded-b-[26px] rounded-t-[8px] border-t-2 border-black/25 bg-pokedex-shell p-[18px] lg:flex-1 lg:-translate-x-2 lg:rounded-l-[8px] lg:rounded-r-[26px] lg:border-l-2 lg:border-t-0"
    >
      <div className="mb-[14px] flex min-h-[42px] items-center overflow-hidden whitespace-nowrap rounded-[10px] border-[6px] border-black bg-[#182b1c] px-3 py-2 font-screen text-[17px] tracking-[0.5px] text-[#8fdc9e]">
        #{String(entry.pokemon.id).padStart(4, '0')} {entry.pokemon.displayName} — dados carregados
      </div>

      <div role="tablist" aria-label="Seções da Pokédex" className="mb-3 grid grid-cols-2 gap-2">
        {TABS.map((tab, index) => {
          const active = activeTab === tab.id

          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`pokedex-tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`pokedex-panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={handleTabKeyDown}
              className={cn(
                'flex flex-col items-center gap-1 rounded-[12px] px-[6px] py-3 text-[12px] font-bold transition-transform active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none',
                active
                  ? 'bg-brand-yellow text-black shadow-[0_3px_0_#b39a1f,inset_0_1px_0_rgba(255,255,255,0.4)]'
                  : 'bg-[#265D8F] text-white shadow-[0_3px_0_#163f5e,inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-[#3E82C4]',
              )}
            >
              <span aria-hidden="true" className="text-[18px]">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      <div className="min-h-[300px] rounded-[16px] border-[10px] border-black bg-cream p-4 text-black shadow-[inset_0_0_0_3px_rgba(0,0,0,0.1)]">
        <div
          role="tabpanel"
          id={`pokedex-panel-${activeTab}`}
          aria-labelledby={`pokedex-tab-${activeTab}`}
          tabIndex={0}
          className="min-h-[220px] focus-visible:outline-none"
        >
          <PokedexTabContent tab={activeTab} entry={entry} />
        </div>
      </div>

      <div aria-hidden="true" className="mt-[14px] flex items-center gap-2">
        <span className="h-[26px] flex-1 rounded-[6px] bg-cream shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]" />
        <span className="h-[26px] flex-1 rounded-[6px] bg-cream shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]" />
        <span className="h-[26px] flex-1 rounded-[6px] bg-[#237339] shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]" />
        <span className="h-[26px] flex-1 rounded-[6px] bg-[#237339] shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]" />
        <span className="h-[16px] w-[16px] flex-none rounded-full bg-brand-yellow shadow-[0_0_6px_2px_#FFD93D]" />
      </div>
    </section>
  )
}

export function PokedexDevice({ entry, onPrev, onNext, activeTab, onTabChange }) {
  return (
    <div className="flex w-full justify-center px-4 pb-14 pt-6 md:px-6">
      <div className="flex w-full max-w-[980px] flex-col drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)] lg:flex-row">
        <DeviceLeftPanel entry={entry} onPrev={onPrev} onNext={onNext} />
        <DeviceHinge />
        <DeviceRightPanel entry={entry} activeTab={activeTab} onTabChange={onTabChange} />
      </div>
    </div>
  )
}
