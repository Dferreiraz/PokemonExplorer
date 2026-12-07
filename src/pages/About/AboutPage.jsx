import { Button } from '../../components/common/Button'
import { PageShell } from '../../components/common/PageShell'
import { ArrowLeft, Compass, Github, Layers } from '../../components/common/Icons'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

const STACK = [
  { name: 'React 19', role: 'Interface e composição de componentes' },
  { name: 'Vite 8', role: 'Desenvolvimento e build' },
  { name: 'Tailwind CSS 3.4.19', role: 'Única camada de estilização' },
  { name: 'React Router 7', role: 'Rotas e navegação' },
]

export function AboutPage() {
  useDocumentTitle('Sobre — Pokémon Explorer')

  return (
    <PageShell
      tone="neutral"
      eyebrow="Sobre o projeto"
      title="Um dispositivo de campo para duas lentes."
      description="O Pokémon Explorer reúne a nostalgia do arquivo clássico e a agilidade da descoberta moderna em um único produto, com identidade visual compartilhada."
      actions={
        <>
          <Button to="/" variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início
          </Button>
          <Button to="/explorer" variant="primary">
            <Compass className="h-4 w-4" />
            Explorar Pokémon
          </Button>
        </>
      }
    >
      <div className="space-y-10">
        <section aria-labelledby="conceito-titulo">
          <h2 id="conceito-titulo" className="text-lg font-bold tracking-tight text-cream">
            O conceito
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            A metáfora é simples: uma Poké Ball geométrica funciona como lente e obturador. Cada
            modalidade é um modo de olhar para o mesmo mundo — a Pokédex aprofunda, o Explorer
            descobre. A marca é própria e não utiliza o logotipo oficial da franquia.
          </p>
        </section>

        <section aria-labelledby="stack-titulo">
          <h2
            id="stack-titulo"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-cream"
          >
            <Layers className="h-4 w-4 text-brand-yellow" />
            Stack desta fundação
          </h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            {STACK.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-line bg-ink-900/70 px-4 py-3"
              >
                <dt className="text-sm font-semibold text-cream">{item.name}</dt>
                <dd className="mt-1 text-xs leading-relaxed text-muted">{item.role}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="creditos-titulo">
          <h2 id="creditos-titulo" className="text-lg font-bold tracking-tight text-cream">
            Créditos e propriedade intelectual
          </h2>
          <div className="mt-3 rounded-2xl border border-white/10 bg-ink-900/70 p-4">
            <p className="text-sm leading-relaxed text-muted">
              Projeto de estudo, sem vínculo com Nintendo, Creatures ou Game Freak. Pokémon, nomes
              de personagens e sprites pertencem aos seus respectivos titulares. Os dados serão
              consumidos da PokéAPI com atribuição nas próximas etapas.
            </p>
            <a
              href="https://github.com/Dferreiraz/PokemonExplorer"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full text-sm font-medium text-cream transition hover:text-brand-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none"
            >
              <Github className="h-4 w-4" />
              Repositório no GitHub
            </a>
          </div>
        </section>
      </div>
    </PageShell>
  )
}
