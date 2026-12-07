import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { BrandMark } from '../common/BrandMark'
import { Close, Menu } from '../common/Icons'
import { cn } from '../../lib/cn'

const NAV_ITEMS = [
  { to: '/', label: 'Início', exact: true },
  { to: '/explorer', label: 'Explorer' },
  { to: '/pokedex/1', label: 'Pokédex', prefix: '/pokedex' },
  { to: '/about', label: 'Sobre' },
]

function isItemActive(item, pathname) {
  if (item.prefix) return pathname.startsWith(item.prefix)
  if (item.exact) return pathname === item.to
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const firstLinkRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    if (!open) return undefined

    firstLinkRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink-950/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
        >
          <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-12 motion-reduce:transition-none" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[9px] tracking-[0.28em] text-brand-yellow">
              POKÉMON
            </span>
            <span className="mt-1 text-lg font-extrabold tracking-tight text-cream">
              Explorer
            </span>
          </span>
        </Link>

        <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item, pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none',
                  active
                    ? 'bg-white/10 text-cream'
                    : 'text-muted hover:bg-white/5 hover:text-cream',
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white/5 text-cream transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 md:hidden motion-reduce:transition-none"
        >
          {open ? <Close className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div id="menu-mobile" className="border-t border-white/5 bg-ink-950/95 md:hidden">
          <nav
            aria-label="Navegação mobile"
            className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item, index) => {
              const active = isItemActive(item, pathname)
              return (
                <Link
                  key={item.to}
                  ref={index === 0 ? firstLinkRef : undefined}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-2xl px-4 py-3 text-base font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 motion-reduce:transition-none',
                    active
                      ? 'bg-white/10 text-cream'
                      : 'text-muted hover:bg-white/5 hover:text-cream',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
