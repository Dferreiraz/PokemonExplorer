import { Button } from '../../components/common/Button'
import { PageShell } from '../../components/common/PageShell'
import { Compass, Home } from '../../components/common/Icons'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Rota não encontrada — Pokémon Explorer')

  return (
    <PageShell
      tone="neutral"
      eyebrow="Erro 404"
      title="Essa rota saiu do radar."
      description="O endereço acessado não existe ou foi movido. Volte ao início e escolha uma das duas lentes para continuar explorando."
      actions={
        <>
          <Button to="/" variant="outline">
            <Home className="h-4 w-4" />
            Voltar ao início
          </Button>
          <Button to="/explorer" variant="primary">
            <Compass className="h-4 w-4" />
            Abrir o Explorer
          </Button>
        </>
      }
    />
  )
}
