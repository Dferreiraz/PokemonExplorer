import { MAX_SPECIES_ID } from './config'
import { ApiError, fetchJson } from './http'
import { apiCache } from './cache'
import { CANONICAL_TYPES, TYPE_LABELS_PT, normalizePokemon, toIndexEntry } from './normalize'

const KEYS = {
  index: 'pokemon:index',
  types: 'types:all',
  type: (name) => `type:${name}`,
  detail: (id) => `pokemon:${id}`,
}

/**
 * A PokéAPI numera formas alternativas a partir de 10001 (`charizard-mega-x`,
 * `deoxys-attack`...). A partir de 10000 ficam apenas as espécies da Pokédex
 * nacional, que são o escopo desta listagem.
 */
function isSpecies(id) {
  return Number.isInteger(id) && id > 0 && id < MAX_SPECIES_ID
}

function extractId(url) {
  if (typeof url !== 'string') return null
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

/**
 * A PokéAPI lista formas alternativas com IDs próprios a partir de 10001.
 * Mantemos uma entrada por espécie e, por segurança, uma por ID.
 */
function toSortedIndex(entries) {
  const byId = new Map()

  entries.forEach((entry) => {
    if (!entry || !isSpecies(entry.id)) return
    const current = byId.get(entry.id)
    if (!current || entry.name.length < current.name.length) byId.set(entry.id, entry)
  })

  return [...byId.values()].sort((a, b) => a.id - b.id)
}

/**
 * Uma única requisição retorna nome + URL de todos os Pokémon.
 * O ID é extraído da URL, então a busca cobre a Pokédex inteira
 * sem baixar detalhes de cada entrada.
 */
export function fetchPokemonIndex({ signal } = {}) {
  return apiCache.remember(KEYS.index, async () => {
    const data = await fetchJson('/pokemon?limit=100000&offset=0', { signal })

    if (!Array.isArray(data?.results)) {
      throw new ApiError('A lista de Pokémon veio em um formato inesperado.')
    }

    const index = toSortedIndex(
      data.results.map((entry) => toIndexEntry(entry?.name, extractId(entry?.url))),
    )

    // Uma lista vazia ou só com formas alternativas é um estado inválido:
    // tratá-la como erro permite retry em vez de deixar a tela sem saída.
    if (index.length === 0) {
      throw new ApiError('A lista de Pokémon veio vazia ou sem entradas utilizáveis.')
    }

    return index
  })
}

/** Lista de tipos disponíveis na API, restrita aos 18 elementais. */
export function fetchTypes({ signal } = {}) {
  return apiCache.remember(KEYS.types, async () => {
    const data = await fetchJson('/type', { signal })

    if (!Array.isArray(data?.results)) {
      throw new ApiError('A lista de tipos veio em um formato inesperado.')
    }

    const available = new Set(data.results.map((entry) => entry?.name))
    const canonical = CANONICAL_TYPES.filter((name) => available.has(name))

    // Se a API mudar o formato, ainda é possível filtrar pelos 18 tipos conhecidos.
    const names = canonical.length > 0 ? canonical : CANONICAL_TYPES

    return names.map((name) => ({ name, label: TYPE_LABELS_PT[name] }))
  })
}

/** Membros de um tipo, já como entradas leves de índice. */
export function fetchPokemonByType(typeName, { signal } = {}) {
  return apiCache.remember(KEYS.type(typeName), async () => {
    const data = await fetchJson(`/type/${typeName}`, { signal })

    if (!Array.isArray(data?.pokemon)) {
      throw new ApiError(`A lista do tipo ${typeName} veio em um formato inesperado.`)
    }

    return toSortedIndex(
      data.pokemon.map((entry) =>
        toIndexEntry(entry?.pokemon?.name, extractId(entry?.pokemon?.url)),
      ),
    )
  })
}

/**
 * Detalhe normalizado de um Pokémon.
 *
 * O `signal` só controla a requisição iniciada por esta chamada: se já houver
 * um carregamento em voo (prefetch ou outra tela), a Promise compartilhada é
 * reaproveitada em vez de ser abortada no meio para todo mundo.
 */
export function fetchPokemonDetail(id, { signal } = {}) {
  return apiCache.remember(KEYS.detail(id), async () => {
    const data = await fetchJson(`/pokemon/${id}`, { signal })
    const normalized = normalizePokemon(data)

    if (!normalized) {
      throw new ApiError(`Os dados do Pokémon #${id} vieram incompletos.`)
    }

    return normalized
  })
}

export function invalidatePokemonIndex() {
  apiCache.remove(KEYS.index)
}

export function invalidateTypes() {
  apiCache.remove(KEYS.types)
}

export function invalidatePokemonByType(typeName) {
  apiCache.remove(KEYS.type(typeName))
}

export function invalidatePokemonDetail(id) {
  apiCache.remove(KEYS.detail(id))
}
