import { Close } from '../common/Icons'
import { TypeBadge } from './TypeBadge'

export function ModalHeader({ titleId, number, title, types = [], onClose, closeButtonRef }) {
  return (
    <header className="flex items-start gap-3 border-b border-line/70 px-4 py-4 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className="font-screen text-sm leading-none text-muted">#{number}</p>
        <h2
          id={titleId}
          title={title}
          className="mt-1 truncate text-xl font-semibold tracking-tight text-cream sm:text-2xl"
        >
          {title}
        </h2>

        {types.length > 0 ? (
          <ul aria-label="Tipos do Pokémon" className="mt-2 flex flex-wrap gap-1.5">
            {types.map((type) => (
              <li key={type}>
                <TypeBadge type={type} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Fechar detalhes do Pokémon"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-ink-900/80 text-muted transition hover:border-cream/25 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow motion-reduce:transition-none"
      >
        <Close className="h-5 w-5" />
      </button>
    </header>
  )
}
