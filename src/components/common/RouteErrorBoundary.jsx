import { useLocation } from 'react-router'
import { ErrorBoundary } from './ErrorBoundary'

/**
 * Isola cada rota. O layout (cabeçalho, conteúdo principal e rodapé) fica
 * fora do limite, então uma falha na página não derruba a navegação.
 *
 * A chave inclui o endereço e a entrada do histórico: qualquer navegação
 * (inclusive para a mesma rota, como "Voltar ao início") limpa o estado de
 * erro e permite que a página seja montada de novo.
 */
export function RouteErrorBoundary({ children, scope = 'esta página' }) {
  const location = useLocation()

  return (
    <ErrorBoundary
      resetKey={`${location.key}:${location.pathname}${location.search}`}
      scope={scope}
    >
      {children}
    </ErrorBoundary>
  )
}
