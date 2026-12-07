import { BrandMark } from '../common/BrandMark'
import { Button } from '../common/Button'
import { ArrowRight, BookOpen, Compass } from '../common/Icons'

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pb-16 lg:pt-28">
        <div className="relative mx-auto max-w-4xl text-center">
          <BrandMark className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 opacity-5" />

          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-2xs font-semibold uppercase tracking-[0.22em] text-muted">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-green opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-green" />
            </span>
            Dispositivo de campo · Fase 1
          </p>

          <h1 className="mt-7 text-4xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-5xl lg:text-6xl">
            Duas formas de explorar
            <span className="mt-2 block bg-gradient-to-r from-brand-yellow via-brand-yellow to-brand-red bg-clip-text text-transparent">
              o mesmo mundo.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Um só dispositivo, duas lentes. Mergulhe no arquivo clássico da Pokédex ou saia em
            campo com o Explorer moderno — a escolha é sua.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Button to="/pokedex/1" variant="retro" size="lg">
              <BookOpen className="h-4 w-4" />
              Acessar Pokédex
            </Button>
            <Button to="/explorer" variant="primary" size="lg">
              <Compass className="h-4 w-4" />
              Explorar Pokémon
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
