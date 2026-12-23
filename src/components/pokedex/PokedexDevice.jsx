import { DeviceHinge } from './DeviceChrome'
import { PokedexLeftPanel } from './PokedexLeftPanel'
import { PokedexRightPanel } from './PokedexRightPanel'

export function PokedexDevice({
  entry,
  onPrev,
  onNext,
  activeTab,
  onTabChange,
  isBusy = false,
  notice = null,
  isFavorite = false,
  onToggleFavorite,
  isShiny = false,
  onToggleShiny,
  onShare,
  shareStatus = 'idle',
}) {
  return (
    <div className="flex w-full justify-center px-4 pb-14 pt-6 md:px-6">
      <div className="flex w-full max-w-[980px] flex-col drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)] lg:flex-row">
        <PokedexLeftPanel
          entry={entry}
          onPrev={onPrev}
          onNext={onNext}
          isBusy={isBusy}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          isShiny={isShiny}
          onToggleShiny={onToggleShiny}
          onShare={onShare}
          shareStatus={shareStatus}
        />
        <DeviceHinge />
        <PokedexRightPanel
          entry={entry}
          activeTab={activeTab}
          onTabChange={onTabChange}
          isBusy={isBusy}
          notice={notice}
        />
      </div>
    </div>
  )
}
