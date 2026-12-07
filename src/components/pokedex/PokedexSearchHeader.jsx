import { useRef } from 'react'

export function PokedexSearchHeader({ onSearch, isSearching = false }) {
  const inputRef = useRef(null)

  const handleSubmit = (event) => {
    event.preventDefault()
    const term = inputRef.current?.value.trim()
    if (!term) {
      inputRef.current?.focus()
      return
    }

    onSearch(term)
    inputRef.current.value = ''
  }

  return (
    <header className="flex flex-wrap items-center gap-5 border-b border-white/[0.06] p-[22px] md:px-12">
      <div
        aria-hidden="true"
        className="h-[46px] w-[46px] flex-none rounded-full border-[3px] border-cream bg-gradient-to-br from-[#79B7EE] via-[#3E82C4] to-[#265D8F] shadow-[0_0_0_3px_#1B1B19,0_0_18px_rgba(62,130,196,0.6)]"
      />

      <div className="min-w-[180px] flex-1 sm:min-w-[220px]">
        <h1 className="mb-1.5 font-display text-xl leading-tight text-[#FF6B4A] [text-shadow:2px_2px_0_#701509] md:text-2xl">
          Pokédex
        </h1>
        <p className="m-0 text-sm font-medium text-[#9C9B92]">
          Explore todos os Pokémon da PokéAPI.
        </p>
      </div>

      <form
        aria-busy={isSearching}
        onSubmit={handleSubmit}
        className="flex w-full min-w-0 flex-1 basis-full gap-2 sm:min-w-[260px] sm:basis-auto sm:max-w-[600px]"
      >
        <label htmlFor="pokedex-search" className="sr-only">
          Buscar Pokémon por nome ou número
        </label>
        <input
          ref={inputRef}
          id="pokedex-search"
          type="text"
          autoComplete="off"
          placeholder="Buscar por nome ou número (ex: pikachu, 25)"
          className="min-w-0 flex-1 rounded-full border-2 border-[#46453F] bg-[#20201d] px-[18px] py-3.5 text-sm text-white transition-colors placeholder:text-[#9C9B92] focus:border-[#E3350D] focus:outline-none"
        />
        <button
          type="submit"
          className="whitespace-nowrap rounded-full bg-gradient-to-b from-[#FF6B4A] to-[#E3350D] px-6 py-3.5 text-sm font-bold text-white shadow-[0_4px_0_#701509] transition-all active:translate-y-[3px] active:shadow-[0_1px_0_#701509] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
        >
          Pesquisar
        </button>
      </form>
    </header>
  )
}
