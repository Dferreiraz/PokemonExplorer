import { cn } from '../../lib/cn'

export function PokedexStatusScreen({ tone = 'loading', children }) {
  const isError = tone === 'error'

  return (
    <div className="flex w-full justify-center px-4 pb-14 pt-8 md:px-6">
      <div
        role={isError ? 'alert' : 'status'}
        className={cn(
          'min-w-[300px] max-w-[560px] rounded-[16px] border-[10px] border-black bg-screen p-8 text-center font-screen text-2xl',
          isError
            ? 'text-brand-red'
            : 'animate-pulse text-screen-ink motion-reduce:animate-none',
        )}
      >
        {children}
      </div>
    </div>
  )
}
