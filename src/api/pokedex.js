import { apiCache } from './cache'
import { fetchJson } from './http'
import { fetchPokemonDetail } from './pokeapi'
import {
  normalizeAbilityDetail,
  normalizeEvolutionChain,
  normalizeSpecies,
  normalizeTypeRelations,
  normalizeVariation,
} from './normalize'

/**
 * Normaliza a chave de cache: `/pokedex/025` e `/pokedex/25` devem compartilhar
 * a mesma ficha, assim como o prefetch do vizinho e a navegação real.
 */
function entryKey(idOrName) {
  const value = String(idOrName ?? '').trim()
  const numeric = Number(value)
  return Number.isInteger(numeric) && numeric > 0 ? String(numeric) : value.toLowerCase()
}

const KEYS = {
  entry: (idOrName) => `pokedex:${entryKey(idOrName)}`,
}

const EMPTY_EVOLUTION = { baseId: null, baseName: '', evolutions: [] }
const EMPTY_RELATIONS = { weak: [], resist: [] }

/**
 * Busca opcional: blocos complementares degradam para vazio, mas um
 * cancelamento real precisa subir para interromper a ficha inteira.
 */
function fetchOptional(url, signal) {
  return fetchJson(url, { signal }).catch((error) => {
    if (error?.name === 'AbortError') throw error
    return null
  })
}

async function loadEvolution(speciesData, signal) {
  const url = speciesData?.evolution_chain?.url
  if (!url) return EMPTY_EVOLUTION

  try {
    return normalizeEvolutionChain(await fetchJson(url, { signal }))
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    return EMPTY_EVOLUTION
  }
}

async function loadAbilities(pokemon, signal) {
  const entries = pokemon.abilities.slice(0, 3)
  const details = await Promise.all(
    entries.map((ability) => fetchOptional(`/ability/${ability.name}`, signal)),
  )

  return entries.map((ability, index) => normalizeAbilityDetail(ability, details[index]))
}

async function loadTypeRelations(pokemon, signal) {
  if (pokemon.types.length === 0) return EMPTY_RELATIONS

  const details = await Promise.all(
    pokemon.types.map((type) => fetchOptional(`/type/${type}`, signal)),
  )

  return normalizeTypeRelations(details.filter(Boolean))
}

async function loadVariations(speciesData, signal) {
  const varieties = Array.isArray(speciesData?.varieties)
    ? speciesData.varieties.filter((variety) => !variety.is_default)
    : []

  if (varieties.length === 0) return []

  const details = await Promise.all(
    varieties.map((variety) => fetchOptional(variety.pokemon.url, signal)),
  )

  return details.filter(Boolean).map(normalizeVariation).filter(Boolean)
}

async function loadPokedexEntry(idOrName, signal) {
  const pokemon = await fetchPokemonDetail(idOrName, { signal })
  const speciesData = await fetchJson(`/pokemon-species/${pokemon.id}`, { signal })

  const [evolution, abilities, relations, variations] = await Promise.all([
    loadEvolution(speciesData, signal),
    loadAbilities(pokemon, signal),
    loadTypeRelations(pokemon, signal),
    loadVariations(speciesData, signal),
  ])

  return {
    pokemon,
    species: normalizeSpecies(speciesData),
    evolution,
    abilities,
    relations,
    variations,
  }
}

/**
 * Ficha completa do modo Pokédex: detalhe normalizado, espécie, evoluções,
 * habilidades, relações de tipo e formas alternativas. Cada bloco opcional
 * degrada para um estado vazio em vez de derrubar a ficha inteira.
 *
 * `signal` cancela a rede quando o usuário troca de Pokémon rapidamente.
 */
export function fetchPokedexEntry(idOrName, { signal } = {}) {
  return apiCache.remember(KEYS.entry(idOrName), () => loadPokedexEntry(idOrName, signal))
}

/**
 * Leitura síncrona do cache, usada pelo hook para entregar uma ficha já
 * visitada sem passar por um frame de carregamento.
 */
export function peekPokedexEntry(idOrName) {
  return apiCache.get(KEYS.entry(idOrName)) ?? null
}

export function invalidatePokedexEntry(idOrName) {
  apiCache.remove(KEYS.entry(idOrName))
}
