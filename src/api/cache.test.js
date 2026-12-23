import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryCache } from './cache'

describe('createMemoryCache', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('reaproveita o valor dentro do TTL e recarrega depois de expirar', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))

    const cache = createMemoryCache({ ttl: 1000 })
    const loader = vi.fn().mockResolvedValue('valor')

    await expect(cache.remember('chave', loader)).resolves.toBe('valor')
    await expect(cache.remember('chave', loader)).resolves.toBe('valor')
    expect(loader).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(1001)

    await expect(cache.remember('chave', loader)).resolves.toBe('valor')
    expect(loader).toHaveBeenCalledTimes(2)
  })

  it('deduplica requisições em voo para a mesma chave', async () => {
    const cache = createMemoryCache({ ttl: 1000 })
    let resolveLoader
    const loader = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveLoader = resolve
        }),
    )

    const first = cache.remember('chave', loader)
    const second = cache.remember('chave', loader)

    expect(loader).toHaveBeenCalledTimes(1)

    resolveLoader('compartilhado')

    await expect(Promise.all([first, second])).resolves.toEqual(['compartilhado', 'compartilhado'])
  })

  it('não guarda rejeições e permite nova tentativa', async () => {
    const cache = createMemoryCache({ ttl: 1000 })
    const loader = vi.fn().mockRejectedValueOnce(new Error('falhou')).mockResolvedValueOnce('ok')

    await expect(cache.remember('chave', loader)).rejects.toThrow('falhou')
    await expect(cache.remember('chave', loader)).resolves.toBe('ok')
    expect(loader).toHaveBeenCalledTimes(2)
  })

  it('remove e limpa entradas', async () => {
    const cache = createMemoryCache({ ttl: 1000 })
    const loader = vi.fn().mockResolvedValue('valor')

    await cache.remember('a', loader)
    await cache.remember('b', loader)
    expect(cache.size).toBe(2)

    cache.remove('a')
    expect(cache.size).toBe(1)
    expect(cache.get('a')).toBeUndefined()

    cache.clear()
    expect(cache.size).toBe(0)
  })
})
