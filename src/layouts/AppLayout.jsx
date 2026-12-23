import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { SiteHeader } from '../components/layout/SiteHeader'
import { SiteFooter } from '../components/layout/SiteFooter'

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-16 text-sm text-muted sm:px-6 lg:px-8"
    >
      <span
        aria-hidden="true"
        className="h-3 w-3 animate-pulse rounded-full bg-brand-yellow motion-reduce:animate-none"
      />
      Carregando página…
    </div>
  )
}

export function AppLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col bg-ink-950 font-body text-cream">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-yellow focus:px-5 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-950 focus:outline-none"
      >
        Pular para o conteúdo
      </a>

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-brand-red/10 blur-3xl" />
        <div className="absolute -right-40 top-1/3 h-[26rem] w-[26rem] rounded-full bg-brand-blue/10 blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid bg-dots opacity-30" />
      </div>

      <SiteHeader />

      <main id="conteudo" className="relative flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  )
}
