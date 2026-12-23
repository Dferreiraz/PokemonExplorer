import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import { RouteErrorBoundary } from '../components/common/RouteErrorBoundary'
import { AppLayout } from '../layouts/AppLayout'

// Cada página vira um chunk próprio: a rota carregada sob demanda mantém o
// bundle inicial pequeno. O <Suspense> fica no AppLayout, preservando header,
// footer e a casca visual durante a transição.
const HomePage = lazy(() =>
  import('../pages/Home/HomePage').then((module) => ({ default: module.HomePage })),
)
const ExplorerPage = lazy(() =>
  import('../pages/Explorer/ExplorerPage').then((module) => ({ default: module.ExplorerPage })),
)
const PokedexPage = lazy(() =>
  import('../pages/Pokedex/PokedexPage').then((module) => ({ default: module.PokedexPage })),
)
const AboutPage = lazy(() =>
  import('../pages/About/AboutPage').then((module) => ({ default: module.AboutPage })),
)
const NotFoundPage = lazy(() =>
  import('../pages/NotFound/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
)

function withBoundary(element) {
  return <RouteErrorBoundary>{element}</RouteErrorBoundary>
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={withBoundary(<HomePage />)} />
        <Route path="explorer" element={withBoundary(<ExplorerPage />)} />
        <Route path="pokedex/:id" element={withBoundary(<PokedexPage />)} />
        <Route path="about" element={withBoundary(<AboutPage />)} />
        <Route path="*" element={withBoundary(<NotFoundPage />)} />
      </Route>
    </Routes>
  )
}
