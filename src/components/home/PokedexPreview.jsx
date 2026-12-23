import { cn } from '../../lib/cn'

function ScreenStat({ label, width }) {
  return (
    <div className="flex items-center gap-2 text-[10px] leading-none">
      <span className="w-6 tracking-widest">{label}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-screen-line/60">
        <span className={cn('block h-full rounded-full bg-screen-ink/70', width)} />
      </span>
    </div>
  )
}

function DirectionalPad() {
  const segment = 'h-2.5 w-2.5 rounded-[2px] bg-black/50'

  return (
    <div className="grid grid-cols-3 grid-rows-3 gap-0.5" aria-hidden="true">
      <span />
      <span className={segment} />
      <span />
      <span className={segment} />
      <span className="h-2.5 w-2.5 rounded-[2px] bg-black/70" />
      <span className={segment} />
      <span />
      <span className={segment} />
      <span />
    </div>
  )
}

export function PokedexPreview() {
  return (
    <div className="relative flex h-full items-center justify-center px-6 pt-6">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/10 to-transparent"
      />

      <div className="relative w-full max-w-[19rem] rounded-[1.75rem] border-4 border-black bg-pokedex-shell p-3 shadow-2xl">
        <div className="flex items-center gap-2 pb-2">
          <span className="h-9 w-9 animate-lens-glow rounded-full border-2 border-black bg-brand-blue shadow-pokedex-lens motion-reduce:animate-none" />
          <span className="h-2.5 w-2.5 animate-blink rounded-full border border-black bg-brand-red motion-reduce:animate-none" />
          <span className="h-2.5 w-2.5 animate-blink rounded-full border border-black bg-brand-yellow [animation-delay:0.8s] motion-reduce:animate-none" />
          <div className="ml-auto flex flex-col gap-1" aria-hidden="true">
            <span className="h-1 w-8 rounded-full bg-black/40" />
            <span className="h-1 w-8 rounded-full bg-black/40" />
            <span className="h-1 w-6 rounded-full bg-black/40" />
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border-4 border-black bg-screen p-3 shadow-inset-screen">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-pokedex-screen"
          />
          <div className="relative font-screen text-screen-ink">
            <div className="flex items-center justify-between text-sm leading-none">
              <span className="tracking-widest">#0025</span>
              <span className="text-2xs tracking-widest">ONLINE</span>
            </div>
            <p className="mt-1 text-2xl leading-none tracking-wide">PIKACHU</p>
            <div className="mt-2 flex gap-1.5">
              <span className="rounded-sm bg-type-electric px-1.5 py-0.5 text-[10px] font-bold leading-none text-screen-ink">
                ELÉTRICO
              </span>
              <span className="rounded-sm bg-type-electric/20 px-1.5 py-0.5 text-[10px] leading-none text-screen-ink">
                GEN 1
              </span>
            </div>
            <div className="mt-3 space-y-1.5">
              <ScreenStat label="HP" width="w-[35%]" />
              <ScreenStat label="ATK" width="w-[55%]" />
              <ScreenStat label="SPD" width="w-[90%]" />
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between">
          <DirectionalPad />
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-5 w-5 rounded-full border-2 border-black bg-brand-blue/80" />
            <span className="h-5 w-5 rounded-full border-2 border-black bg-brand-yellow/90" />
          </div>
        </div>
      </div>
    </div>
  )
}
