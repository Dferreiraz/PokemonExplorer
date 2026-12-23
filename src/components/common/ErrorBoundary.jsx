import { Component } from 'react'
import { ErrorFallback } from './ErrorFallback'

/**
 * Limite de erro de renderização compatível com React 19 (ainda baseado em
 * classe). Ele isola a falha da área protegida e oferece uma nova tentativa.
 *
 * `resetKey` permite que a rota limpe o estado de erro ao mudar de endereço,
 * sem remontar o restante da aplicação.
 *
 * Limitações inerentes ao React: não captura erros assíncronos (Promises,
 * timers), erros em handlers de eventos nem erros fora da árvore React.
 */
export class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidUpdate(previousProps) {
    if (this.state.hasError && previousProps.resetKey !== this.props.resetKey) {
      this.reset()
    }
  }

  reset = () => {
    this.setState({ hasError: false })
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback scope={this.props.scope} level={this.props.level} onRetry={this.reset} />
      )
    }

    return this.props.children
  }
}
