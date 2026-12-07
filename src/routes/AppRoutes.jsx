import { Route, Routes } from 'react-router'
import { RouteErrorBoundary } from '../components/common/RouteErrorBoundary'
import { AppLayout } from '../layouts/AppLayout'
import { HomePage } from '../pages/Home/HomePage'
import { ExplorerPage } from '../pages/Explorer/ExplorerPage'
import { PokedexPage } from '../pages/Pokedex/PokedexPage'
import { AboutPage } from '../pages/About/AboutPage'
import { NotFoundPage } from '../pages/NotFound/NotFoundPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          index
          element={
            <RouteErrorBoundary>
              <HomePage />
            </RouteErrorBoundary>
          }
        />
        <Route
          path="explorer"
          element={
            <RouteErrorBoundary>
              <ExplorerPage />
            </RouteErrorBoundary>
          }
        />
        <Route
          path="pokedex/:id"
          element={
            <RouteErrorBoundary>
              <PokedexPage />
            </RouteErrorBoundary>
          }
        />
        <Route
          path="about"
          element={
            <RouteErrorBoundary>
              <AboutPage />
            </RouteErrorBoundary>
          }
        />
        <Route
          path="*"
          element={
            <RouteErrorBoundary>
              <NotFoundPage />
            </RouteErrorBoundary>
          }
        />
      </Route>
    </Routes>
  )
}
