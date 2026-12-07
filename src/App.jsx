import { BrowserRouter } from 'react-router'
import { RouteErrorBoundary } from './components/common/RouteErrorBoundary'
import { AppRoutes } from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <RouteErrorBoundary scope="a aplicação">
        <AppRoutes />
      </RouteErrorBoundary>
    </BrowserRouter>
  )
}
