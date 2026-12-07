import { CACHE_TTL_MS } from './config'

/**
 * Cache em memória com TTL e deduplicação de requisições em voo.
 * A mesma chave pedida duas vezes enquanto a primeira ainda não resolve
 * reaproveita a mesma Promise, evitando chamadas duplicadas.
 */
export function createMemoryCache({ ttl = CACHE_TTL_MS } = {}) {
  const entries = new Map()
  const inflight = new Map()

  function get(key) {
    const entry = entries.get(key)
    if (!entry) return undefined
    if (entry.expiresAt <= Date.now()) {
      entries.delete(key)
      return undefined
    }
    return entry.value
  }

  function set(key, value) {
    entries.set(key, { value, expiresAt: Date.now() + ttl })
    return value
  }

  function remove(key) {
    entries.delete(key)
    inflight.delete(key)
  }

  function clear() {
    entries.clear()
    inflight.clear()
  }

  async function remember(key, loader) {
    const cached = get(key)
    if (cached !== undefined) return cached

    const pending = inflight.get(key)
    if (pending) return pending

    const promise = (async () => {
      try {
        const value = await loader()
        set(key, value)
        return value
      } finally {
        inflight.delete(key)
      }
    })()

    inflight.set(key, promise)
    return promise
  }

  return {
    get,
    set,
    remove,
    clear,
    remember,
    get size() {
      return entries.size
    },
  }
}

/** Cache compartilhado por toda a aplicação. */
export const apiCache = createMemoryCache()
