import { cn } from '../../lib/cn'

export function DeviceHinge() {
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

export function DeviceLights({ isBusy = false }) {
  return (
    <div className="mb-[14px] flex items-center gap-[10px] pl-1">
      <div
        aria-hidden="true"
        className={cn(
          'relative h-[52px] w-[52px] flex-none rounded-full border-4 border-cream bg-[radial-gradient(circle_at_32%_28%,#cdeeff_0%,#79B7EE_30%,#3E82C4_60%,#265D8F_100%)]',
          isBusy ? 'animate-pulse' : 'animate-pokedex-lens',
          'motion-reduce:animate-none',
        )}
      >
        <div className="absolute left-[20%] top-[15%] h-[22%] w-[30%] rounded-full bg-white/85 blur-[1px]" />
      </div>

      <div aria-hidden="true" className="ml-0.5 flex gap-2">
        <span className="h-[10px] w-[10px] rounded-full border-2 border-black/35 bg-[#FF6B4A] shadow-[0_0_6px_1px_#FF6B4A]" />
        <span
          className={cn(
            'h-[10px] w-[10px] rounded-full border-2 border-black/35 bg-[#FFD93D] shadow-[0_0_6px_1px_#FFD93D]',
            isBusy ? 'animate-pulse' : 'animate-blink',
            'motion-reduce:animate-none',
          )}
        />
        <span className="h-[10px] w-[10px] rounded-full border-2 border-black/35 bg-[#3FAE55] shadow-[0_0_6px_1px_#3FAE55]" />
      </div>
    </div>
  )
}

export function ScreenScan({ className }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-1/3 animate-scan bg-gradient-to-b from-transparent to-transparent [animation-duration:2.4s] motion-reduce:animate-none',
          className,
        )}
      />
    </div>
  )
}
