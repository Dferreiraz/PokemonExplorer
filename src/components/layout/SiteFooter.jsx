import { Link } from 'react-router'
import { BrandMark } from '../common/BrandMark'
import { Github } from '../common/Icons'

const FOOTER_LINKS = [
  { to: '/', label: 'Início' },
  { to: '/explorer', label: 'Explorer' },
  { to: '/pokedex/1', label: 'Pokédex' },
  { to: '/about', label: 'Sobre' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-ink-950">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <BrandMark className="h-8 w-8" />
              <span className="flex flex-col leading-none">
                <span className="font-display text-[8px] tracking-[0.28em] text-brand-yellow">
                  POKÉMON
                </span>
                <span className="mt-1 text-base font-extrabold tracking-tight text-cream">
                  Explorer
                </span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Um dispositivo de campo para explorar o mundo Pokémon por duas lentes: o arquivo
              clássico e a descoberta moderna.
            </p>
            <a
              href="https://github.com/Dferreiraz/PokemonExplorer"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full text-sm text-muted transition hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
            >
              <Github className="h-4 w-4" />
              Ver no GitHub
            </a>
          </div>

          <nav aria-label="Links do rodapé" className="flex flex-wrap gap-x-8 gap-y-3">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm text-muted transition hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-white/5 pt-6">
          <p className="text-xs leading-relaxed text-muted">
            © 2026 Pokémon Explorer · Projeto de estudo, sem vínculo com Nintendo, Creatures ou
            Game Freak. Pokémon e nomes relacionados pertencem aos seus respectivos titulares.
          </p>
        </div>
      </div>
    </footer>
  )
}
