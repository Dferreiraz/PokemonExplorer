import { useRef } from 'react'
import { Close, Search } from '../common/Icons'

export function SearchBar({ value, onChange, onClear, isPending, inputRef }) {
  const fallbackInputRef = useRef(null)
  const resolvedInputRef = inputRef ?? fallbackInputRef

  const handleClear = () => {
    onClear()
    // O botão de limpar desaparece; devolve o foco ao campo estável.
    resolvedInputRef.current?.focus({ preventScroll: true })
  }

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="w-full">
      <label htmlFor="explorer-search" className="sr-only">
        Buscar Pokémon por nome ou número da Pokédex
      </label>

      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
        />

        <input
          id="explorer-search"
          ref={resolvedInputRef}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Buscar por nome ou número (ex.: pikachu, 25)"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          enterKeyHint="search"
          aria-describedby="explorer-search-hint"
          className="h-12 w-full rounded-full border border-line bg-ink-950/70 pl-12 pr-12 text-sm text-cream placeholder:text-muted/80 transition focus-visible:border-brand-blue-light/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
        />

        {value ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Limpar busca"
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
          >
            <Close className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <p id="explorer-search-hint" className="mt-2 pl-4 text-2xs text-muted">
        {isPending
          ? 'Aplicando busca…'
          : 'A busca cobre todos os Pokémon da Pokédex, não apenas os já carregados.'}
      </p>

      {/* Anuncia só o debounce; o resultado é anunciado pela região de status
          do Explorer, evitando dois anúncios para a mesma atualização. */}
      <p role="status" className="sr-only">
        {isPending ? 'Aplicando busca…' : ''}
      </p>
    </form>
  )
}
