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

const KEYS = {
  entry: (idOrName) => `pokedex:${idOrName}`,
}

const EMPTY_EVOLUTION = { baseId: null, baseName: '', evolutions: [] }
const EMPTY_RELATIONS = { weak: [], resist: [] }

async function loadEvolution(speciesData) {
  const url = speciesData?.evolution_chain?.url
  if (!url) return EMPTY_EVOLUTION

  try {
    return normalizeEvolutionChain(await fetchJson(url))
  } catch {
    return EMPTY_EVOLUTION
  }
}

async function loadAbilities(pokemon) {
  const entries = pokemon.abilities.slice(0, 3)
  const details = await Promise.all(
    entries.map((ability) => fetchJson(`/ability/${ability.name}`).catch(() => null)),
  )

  return entries.map((ability, index) => normalizeAbilityDetail(ability, details[index]))
}

async function loadTypeRelations(pokemon) {
  if (pokemon.types.length === 0) return EMPTY_RELATIONS

  const details = await Promise.all(
    pokemon.types.map((type) => fetchJson(`/type/${type}`).catch(() => null)),
  )

  return normalizeTypeRelations(details.filter(Boolean))
}

async function loadVariations(speciesData) {
  const varieties = Array.isArray(speciesData?.varieties)
    ? speciesData.varieties.filter((variety) => !variety.is_default)
    : []

  if (varieties.length === 0) return []

  const details = await Promise.all(
    varieties.map((variety) => fetchJson(variety.pokemon.url).catch(() => null)),
  )

  return details.filter(Boolean).map(normalizeVariation).filter(Boolean)
}

/**
 * Ficha completa do modo Pokédex: detalhe normalizado, espécie, evoluções,
 * habilidades, relações de tipo e formas alternativas. Cada bloco opcional
 * degrada para um estado vazio em vez de derrubar a ficha inteira.
 */
export function fetchPokedexEntry(idOrName) {
  return apiCache.remember(KEYS.entry(idOrName), async () => {
    const pokemon = await fetchPokemonDetail(idOrName)
    const speciesData = await fetchJson(`/pokemon-species/${pokemon.id}`)

    const [evolution, abilities, relations, variations] = await Promise.all([
      loadEvolution(speciesData),
      loadAbilities(pokemon),
      loadTypeRelations(pokemon),
      loadVariations(speciesData),
    ])

    return {
      pokemon,
      species: normalizeSpecies(speciesData),
      evolution,
      abilities,
      relations,
      variations,
    }
  })
}

export function invalidatePokedexEntry(idOrName) {
  apiCache.remove(KEYS.entry(idOrName))
}
