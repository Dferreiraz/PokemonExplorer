import { useRef } from 'react'
import { cn } from '../../lib/cn'
import { PokedexTabContent } from './PokedexTabContent'
import { ScreenScan } from './DeviceChrome'

const TABS = [
  { id: 'info', label: 'Informações', icon: '📋' },
  { id: 'stats', label: 'Estatísticas', icon: '⚔️' },
  { id: 'evo', label: 'Evoluções', icon: '🧬' },
  { id: 'variations', label: 'Variações', icon: '✨' },
  { id: 'abilities', label: 'Habilidades', icon: '💪' },
  { id: 'habitat', label: 'Habitat', icon: '🌎' },
]

export function PokedexRightPanel({
  entry,
  activeTab,
  onTabChange,
  isBusy = false,
  notice = null,
}) {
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

  const statusText = isBusy ? 'sincronizando...' : notice ? 'atenção' : 'dados carregados'

  return (
    <section
      aria-label="Painel de dados da Pokédex"
      aria-busy={isBusy}
      className="relative z-[1] min-w-0 flex-none rounded-b-[26px] rounded-t-[8px] border-t-2 border-black/25 bg-pokedex-shell p-[18px] lg:flex-1 lg:-translate-x-2 lg:rounded-l-[8px] lg:rounded-r-[26px] lg:border-l-2 lg:border-t-0"
    >
      <div
        aria-live="polite"
        className="mb-[14px] flex min-h-[42px] items-center overflow-hidden whitespace-nowrap rounded-[10px] border-[6px] border-black bg-[#182b1c] px-3 py-2 font-screen text-[17px] tracking-[0.5px] text-[#8fdc9e]"
      >
        #{String(entry.pokemon.id).padStart(4, '0')} {entry.pokemon.displayName} — {statusText}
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

      <div className="relative min-h-[300px] overflow-hidden rounded-[16px] border-[10px] border-black bg-cream p-4 text-black shadow-[inset_0_0_0_3px_rgba(0,0,0,0.1)]">
        {notice ? (
          <div
            role="alert"
            className="relative z-20 mb-3 rounded-[8px] border-2 border-brand-red/50 bg-[#fff0ed] px-3 py-2 text-[12px] font-bold leading-snug text-brand-red-dark"
          >
            {notice}
          </div>
        ) : null}

        <div
          role="tabpanel"
          id={`pokedex-panel-${activeTab}`}
          aria-labelledby={`pokedex-tab-${activeTab}`}
          aria-busy={isBusy}
          tabIndex={0}
          className="min-h-[220px] focus-visible:outline-none"
        >
          <PokedexTabContent tab={activeTab} entry={entry} />
        </div>

        {isBusy ? <ScreenScan className="via-[#182B1C]/10" /> : null}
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
