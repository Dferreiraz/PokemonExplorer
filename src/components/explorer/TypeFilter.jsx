import { memo, useRef } from 'react'
import { AlertTriangle, Check, Filter, Refresh } from '../common/Icons'
import { cn } from '../../lib/cn'
import { getTypeStyle } from '../../lib/typeStyles'

/**
 * Cada tipo é um chip independente. A memoização evita re-renderizar os 18
 * chips quando apenas o texto da busca, um lote de detalhes ou o modal muda;
 * somente o chip que ganha/perde `aria-pressed` é atualizado.
 */
const TypeChip = memo(function TypeChip({ name, label, isActive, onSelect }) {
  const style = getTypeStyle(name)

  return (
    <button
      type="button"
      onClick={() => onSelect(name)}
      aria-pressed={isActive}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-2xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none',
        isActive
          ? 'border-brand-blue-light/70 bg-brand-blue/25 text-cream'
          : 'border-line bg-ink-900/70 text-muted hover:border-cream/25 hover:text-cream',
      )}
    >
      <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', style.dot)} />
      {label}
      {isActive ? <Check aria-hidden="true" className="h-3 w-3 text-brand-blue-light" /> : null}
    </button>
  )
})

function TypeFilterSkeleton() {
  const widths = ['w-16', 'w-14', 'w-20', 'w-16', 'w-20', 'w-14', 'w-16', 'w-16']

  return (
    <div aria-hidden="true" className="flex gap-2 overflow-hidden">
      {widths.map((width, index) => (
        <span
          key={`${width}-${index}`}
          className={cn(
            'h-8 shrink-0 animate-pulse rounded-full bg-ink-700/80 motion-reduce:animate-none',
            width,
          )}
        />
      ))}
    </div>
  )
}

export function TypeFilter({ types, status, error, activeType, onSelect, onClear, onRetry }) {
  const headingRef = useRef(null)
  const allButtonRef = useRef(null)

  const handleClear = () => {
    // O botão "Remover filtro" desmonta; "Todos" permanece e representa o novo estado.
    const target = allButtonRef.current ?? headingRef.current
    target?.focus({ preventScroll: true })
    onClear()
  }

  const handleRetry = () => {
    // O botão de retry desmonta durante o carregamento; o rótulo do filtro permanece.
    headingRef.current?.focus({ preventScroll: true })
    onRetry()
  }

  return (
    <div className="mt-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p
          ref={headingRef}
          tabIndex={-1}
          className="flex items-center gap-2 rounded text-2xs font-semibold uppercase tracking-[0.18em] text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
        >
          <Filter aria-hidden="true" className="h-3.5 w-3.5" />
          Filtrar por tipo
        </p>

        {activeType ? (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex min-h-11 items-center rounded-full px-3 py-1 text-2xs font-medium text-brand-blue-light underline-offset-4 transition hover:text-cream hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            Remover filtro
          </button>
        ) : null}
      </div>

      {status === 'error' ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-red/40 bg-brand-red/10 px-3 py-2 text-2xs text-cream/85">
          <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-red" />
          <span className="min-w-0 flex-1">
            {error?.message ?? 'Não foi possível carregar os tipos.'}
          </span>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-semibold text-cream transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            <Refresh aria-hidden="true" className="h-3.5 w-3.5" />
            Tentar novamente
          </button>
        </div>
      ) : status === 'loading' ? (
        <TypeFilterSkeleton />
      ) : (
        <div
          role="group"
          aria-label="Filtro por tipo de Pokémon"
          className="-mx-1 flex flex-wrap gap-2 px-1 pb-1"
        >
          <button
            ref={allButtonRef}
            type="button"
            onClick={onClear}
            aria-pressed={!activeType}
            className={cn(
              'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-2xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none',
              !activeType
                ? 'border-brand-yellow/70 bg-brand-yellow/15 text-cream'
                : 'border-line bg-ink-900/70 text-muted hover:border-cream/25 hover:text-cream',
            )}
          >
            Todos
          </button>

          {types.map((type) => (
            <TypeChip
              key={type.name}
              name={type.name}
              label={type.label}
              isActive={activeType === type.name}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}
