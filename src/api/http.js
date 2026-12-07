import { API_BASE_URL, REQUEST_TIMEOUT_MS } from './config'

export class ApiError extends Error {
  constructor(message, { status = null, url = null, cause = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.url = url
    this.cause = cause
  }
}

function buildUrl(path) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * `fetch` com timeout, normalização de erros e cancelamento externo.
 * Erros de cancelamento do chamador são repassados como `AbortError`
 * para que a camada de estado possa ignorá-los sem exibir mensagem.
 */
export async function fetchJson(path, { signal, timeout = REQUEST_TIMEOUT_MS } = {}) {
  const url = buildUrl(path)
  const controller = new AbortController()
  let timedOut = false

  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeout)

  const forwardAbort = () => controller.abort()
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', forwardAbort, { once: true })
  }

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      throw new ApiError(`A PokéAPI respondeu com status ${response.status}.`, {
        status: response.status,
        url,
      })
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ApiError) throw error

    if (error?.name === 'AbortError') {
      if (!timedOut) throw error
      throw new ApiError('A PokéAPI demorou demais para responder.', { url, cause: error })
    }

    throw new ApiError('Não foi possível conectar à PokéAPI.', { url, cause: error })
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', forwardAbort)
  }
}
