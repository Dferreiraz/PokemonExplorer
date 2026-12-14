import { useEffect, useState } from 'react'
import { fetchPokedexEntry, peekPokedexEntry } from '../api'

const EMPTY_RESULT = { key: null, data: null, error: null, lastData: null }

/**
 * Carrega a ficha completa da Pokédex para o `id` da rota.
 *
 * Comportamento:
 * - **Cache síncrono:** se a ficha já foi visitada, ela é lida do cache durante
 *   o render, sem passar por um frame de loading.
 * - **Keep previous data:** ao trocar de Pokémon, a ficha anterior continua
 *   disponível enquanto a nova carrega, então o chassi nunca desmonta.
 * - **Cancelamento real:** a requisição da navegação anterior é abortada via
 *   `AbortController` quando o `id` muda ou o componente sai de tela.
 * - **Corrida:** respostas de navegações antigas são descartadas.
 */
export function usePokedexEntry(id) {
  const key = id == null ? '' : String(id)
  const [result, setResult] = useState(EMPTY_RESULT)

  // Leitura síncrona: não espera efeito nem paint para usar uma ficha em cache.
  const cached = key ? peekPokedexEntry(key) : null
  const isCurrent = result.key === key
  const data = cached ?? result.data ?? result.lastData
  const error = isCurrent ? result.error : null

  // Só é "inicial" quando não existe nenhuma ficha (nem anterior) para mostrar.
  const isInitialLoading = Boolean(key) && !data && !error
  // Transição: há ficha anterior em tela, mas a do id atual ainda não chegou.
  const isTransitioning = Boolean(key) && !cached && !isCurrent && Boolean(data)

  useEffect(() => {
    if (!key) return undefined

    const controller = new AbortController()
    let retriedAfterSharedAbort = false

    const load = () => {
      fetchPokedexEntry(key, { signal: controller.signal })
        .then((entry) => {
          if (controller.signal.aborted) return
          setResult({ key, data: entry, error: null, lastData: entry })
        })
        .catch((requestError) => {
          if (controller.signal.aborted) return

          if (requestError?.name === 'AbortError') {
            // Em StrictMode o efeito monta/desmonta/remonta: a segunda chamada
            // pode herdar a Promise abortada pela primeira. Uma nova tentativa
            // encontra o cache limpo e inicia a requisição correta.
            if (!retriedAfterSharedAbort) {
              retriedAfterSharedAbort = true
              load()
            }
            return
          }

          setResult((previous) => ({
            key,
            data: null,
            error: requestError,
            lastData: previous.lastData ?? previous.data,
          }))
        })
    }

    load()

    return () => {
      controller.abort()
    }
  }, [key])

  return { data, error, isInitialLoading, isTransitioning }
}
