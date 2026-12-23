export function PokemonCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-ink-900/60"
    >
      <div className="relative flex h-40 items-center justify-center bg-ink-950/50">
        <div className="h-24 w-24 animate-pulse rounded-full bg-ink-700/70 motion-reduce:animate-none" />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-3.5 pb-4 pt-3">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-ink-700/80 motion-reduce:animate-none" />
        <div className="mt-auto flex gap-1.5">
          <div className="h-5 w-16 animate-pulse rounded-full bg-ink-700/70 motion-reduce:animate-none" />
          <div className="h-5 w-12 animate-pulse rounded-full bg-ink-700/60 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  )
}

export function PokemonGridSkeleton({ count = 8 }) {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, index) => (
        <PokemonCardSkeleton key={index} />
      ))}
    </div>
  )
}
