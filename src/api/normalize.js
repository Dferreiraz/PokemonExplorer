/** Nomes em português e ordem canônica dos 18 tipos elementais. */
export const TYPE_LABELS_PT = {
  normal: 'Normal',
  fire: 'Fogo',
  water: 'Água',
  electric: 'Elétrico',
  grass: 'Planta',
  ice: 'Gelo',
  fighting: 'Lutador',
  poison: 'Veneno',
  ground: 'Terra',
  flying: 'Voador',
  psychic: 'Psíquico',
  bug: 'Inseto',
  rock: 'Pedra',
  ghost: 'Fantasma',
  dragon: 'Dragão',
  dark: 'Sombrio',
  steel: 'Aço',
  fairy: 'Fada',
}

export const CANONICAL_TYPES = Object.keys(TYPE_LABELS_PT)

/** Nomes em português e ordem canônica das seis estatísticas-base. */
export const STAT_LABELS_PT = {
  hp: 'HP',
  attack: 'Ataque',
  defense: 'Defesa',
  'special-attack': 'Ataque Especial',
  'special-defense': 'Defesa Especial',
  speed: 'Velocidade',
}

const STAT_ORDER = Object.keys(STAT_LABELS_PT)

const DIACRITICS = /[\u0300-\u036f]/g
// Apóstrofos (reto e tipográficos) são elididos, não viram espaço:
// "Farfetch'd" → "farfetchd", igual ao nome bruto da PokéAPI.
const APOSTROPHES = /['\u2018\u2019\u02bc]/g

/** Texto comparável: sem acento, sem apóstrofo, minúsculo e com espaços normalizados. */
export function normalizeSearchText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .replace(APOSTROPHES, '')
    .toLowerCase()
    .replace(/[^a-z0-9#\s-]/g, ' ')
    .replace(/[-\s]+/g, ' ')
    .trim()
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

const NAME_OVERRIDES = {
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'mr-mime': 'Mr. Mime',
  'mr-rime': 'Mr. Rime',
  'mime-jr': 'Mime Jr.',
  'type-null': 'Type: Null',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  farfetchd: "Farfetch'd",
  sirfetchd: "Sirfetch'd",
  flabebe: 'Flabébé',
  'nidoran-f': 'Nidoran ♀',
  'nidoran-m': 'Nidoran ♂',
}

/** `nidoran-f` → `Nidoran ♀`; `mr-mime` → `Mr. Mime`. */
export function formatPokemonName(name) {
  const raw = typeof name === 'string' && name.trim() ? name.trim() : ''
  if (!raw) return 'Desconhecido'
  if (NAME_OVERRIDES[raw]) return NAME_OVERRIDES[raw]

  const gender = raw.endsWith('-f') ? ' ♀' : raw.endsWith('-m') ? ' ♂' : ''
  const base = gender ? raw.slice(0, -2) : raw

  return `${base.split('-').map(capitalize).join(' ')}${gender}`
}

function firstString(...values) {
  return values.find((value) => typeof value === 'string' && value.length > 0) ?? null
}

/** Entrada leve usada na busca e nos filtros (sem detalhes). */
export function toIndexEntry(name, id) {
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) return null
  if (typeof name !== 'string' || !name.trim()) return null

  return {
    id: numericId,
    name: name.trim(),
    displayName: formatPokemonName(name),
    number: String(numericId).padStart(4, '0'),
    searchName: normalizeSearchText(name),
  }
}

/** Busca por nome ou número, ignorando caixa, acentos e espaços extras. */
export function matchesQuery(entry, rawQuery) {
  const query = normalizeSearchText(rawQuery)
  if (!query) return true

  const digits = query.replace(/^#/, '')

  if (/^\d+$/.test(digits)) {
    const numeric = Number(digits)
    return entry.id === numeric || entry.number.startsWith(digits.padStart(4, '0'))
  }

  if (entry.searchName.includes(query)) return true

  // Nomes compostos: "sir fetchd", "ho oh" e "farfetch d" também devem casar
  // com a forma sem espaços do nome indexado.
  const compactQuery = query.replace(/\s+/g, '')
  return compactQuery.length > 0 && entry.searchName.replace(/\s+/g, '').includes(compactQuery)
}

/**
 * Decímetros/hectogramas da API convertidos para metros/quilogramas.
 * Valores ausentes ou inválidos viram `null` para a interface decidir o texto.
 */
function toMetric(value, divisor) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  return Number((numeric / divisor).toFixed(1))
}

function normalizeAbilities(entries) {
  if (!Array.isArray(entries)) return []

  return [...entries]
    .filter((entry) => typeof entry?.ability?.name === 'string' && entry.ability.name.trim())
    .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
    .map((entry) => ({
      name: entry.ability.name.trim(),
      displayName: formatPokemonName(entry.ability.name),
      isHidden: entry.is_hidden === true,
    }))
}

function normalizeStats(entries) {
  if (!Array.isArray(entries)) return []

  const byName = new Map()

  entries.forEach((entry) => {
    const statName = entry?.stat?.name
    const value = Number(entry?.base_stat)
    if (!STAT_LABELS_PT[statName] || byName.has(statName)) return
    if (!Number.isFinite(value) || value < 0) return

    byName.set(statName, {
      name: statName,
      label: STAT_LABELS_PT[statName],
      value: Math.round(value),
    })
  })

  return STAT_ORDER.filter((statName) => byName.has(statName)).map((statName) =>
    byName.get(statName),
  )
}

/** Converte a resposta de `/pokemon/{id}` em um objeto previsível para a UI. */
export function normalizePokemon(data) {
  const id = Number(data?.id)
  if (!Number.isInteger(id) || id <= 0) return null

  const name =
    typeof data?.name === 'string' && data.name.trim() ? data.name.trim() : `pokemon-${id}`
  const sprites = data?.sprites ?? {}
  const artwork = sprites?.other?.['official-artwork'] ?? {}

  const image = firstString(
    artwork.front_default,
    artwork.front_shiny,
    sprites.front_default,
    sprites.front_shiny,
  )

  const types = Array.isArray(data?.types)
    ? [...data.types]
        .filter((entry) => entry?.type?.name)
        .sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))
        .map((entry) => entry.type.name)
        .filter((type) => Boolean(TYPE_LABELS_PT[type]))
    : []

  return {
    id,
    name,
    displayName: formatPokemonName(name),
    number: String(id).padStart(4, '0'),
    image,
    types,
    primaryType: types[0] ?? 'normal',
    searchName: normalizeSearchText(name),
    heightMeters: toMetric(data?.height, 10),
    weightKg: toMetric(data?.weight, 10),
    baseExperience:
      data?.base_experience != null && Number.isFinite(Number(data.base_experience))
        ? Number(data.base_experience)
        : null,
    abilities: normalizeAbilities(data?.abilities),
    stats: normalizeStats(data?.stats),
    sprites: {
      artwork: firstString(artwork.front_default),
      artworkShiny: firstString(artwork.front_shiny),
      default: firstString(sprites.front_default),
      shiny: firstString(sprites.front_shiny),
    },
  }
}

function extractResourceId(url) {
  if (typeof url !== 'string') return null
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

/**
 * Traduz o primeiro `evolution_details` de um nó da cadeia para o texto curto
 * exibido no painel de evoluções. Mantém o mesmo vocabulário da referência.
 */
export function describeEvolution(details) {
  if (!details) return ''

  const parts = []

  if (details.item) parts.push(`Use ${details.item.name.replace(/-/g, ' ')}`)
  if (details.min_happiness && details.min_happiness >= 220) parts.push('High Friendship')
  if (details.time_of_day) parts.push(`${capitalize(details.time_of_day)} time`)
  if (details.known_move_type) {
    parts.push(`After ${details.known_move_type.name}-type move`)
  }
  if (details.location) {
    parts.push(`Level up near ${details.location.name.replace(/-/g, ' ')}`)
  }
  if (details.trigger?.name === 'level-up' && parts.length === 0) parts.push('Level up')
  if (details.min_beauty) parts.push('High Beauty')
  if (details.gender) parts.push(details.gender === 1 ? 'Female only' : 'Male only')
  if (details.held_item) parts.push(`Holding ${details.held_item.name.replace(/-/g, ' ')}`)
  if (details.trade_species) parts.push(`Trade for ${details.trade_species.name}`)
  if (details.min_affection && details.min_affection >= 2) parts.push('High Affection')

  return parts.join(', ')
}

/** Cadeia de evolução achatada no mesmo formato do painel retrô. */
export function normalizeEvolutionChain(chainData) {
  const baseNode = chainData?.chain
  const baseId = extractResourceId(baseNode?.species?.url)
  const baseName = baseNode?.species?.name ?? ''
  const evolutions = []

  const walk = (node) => {
    if (!Array.isArray(node?.evolves_to)) return

    node.evolves_to.forEach((evolution) => {
      const id = extractResourceId(evolution?.species?.url)
      if (!id) return

      evolutions.push({
        id,
        name: evolution.species.name,
        condition: describeEvolution(evolution.evolution_details?.[0]),
      })

      walk(evolution)
    })
  }

  walk(baseNode)

  return { baseId, baseName, evolutions }
}

/** Dados de espécie usados nas abas Informações e Habitat. */
export function normalizeSpecies(data) {
  const genera = Array.isArray(data?.genera) ? data.genera : []
  const genus =
    genera.find((entry) => entry.language?.name === 'pt') ??
    genera.find((entry) => entry.language?.name === 'en')

  const flavorEntries = Array.isArray(data?.flavor_text_entries) ? data.flavor_text_entries : []
  const flavor =
    flavorEntries.find((entry) => entry.language?.name === 'pt') ??
    flavorEntries.find((entry) => entry.language?.name === 'en')

  const generationName = data?.generation?.name ?? ''
  const habitatName = data?.habitat?.name ?? ''
  const captureRate = Number(data?.capture_rate)
  const generationLabel = generationName
    ? generationName
        .replace('generation-', 'Generation ')
        .replace(/\b[ivx]+\b/i, (roman) => roman.toUpperCase())
    : '—'

  return {
    genus: genus?.genus ?? '—',
    flavorText: flavor?.flavor_text
      ? flavor.flavor_text.replace(/[\n\f\r]/g, ' ')
      : 'Descrição não disponível.',
    generation: generationName.split('-')[1] ?? '',
    generationLabel,
    habitat: habitatName ? capitalize(habitatName.replace(/-/g, ' ')) : 'Desconhecido',
    captureRate: Number.isFinite(captureRate) ? `${captureRate} / 255` : '—',
  }
}

/** Habilidade com o efeito curto em inglês, como na referência. */
export function normalizeAbilityDetail(ability, detail) {
  const effectEntry = detail?.effect_entries?.find((entry) => entry.language?.name === 'en')

  return {
    name: ability.name.replace(/-/g, ' '),
    isHidden: ability.isHidden === true,
    effect: effectEntry?.short_effect ?? 'Descrição não disponível.',
  }
}

/** União de fraquezas/resistências dos tipos do Pokémon. */
export function normalizeTypeRelations(typeDataList) {
  const weak = new Set()
  const resist = new Set()

  typeDataList.forEach((data) => {
    data?.damage_relations?.double_damage_from?.forEach((type) => weak.add(type.name))
    data?.damage_relations?.half_damage_from?.forEach((type) => resist.add(type.name))
  })

  resist.forEach((type) => weak.delete(type))

  return { weak: [...weak], resist: [...resist] }
}

function classifyVariation(name) {
  if (name.includes('mega')) return 'Mega Evolução'
  if (name.includes('gigantamax') || name.includes('g-max')) return 'Gigantamax'
  if (name.includes('alolan')) return 'Forma Alola'
  if (name.includes('galarian')) return 'Forma Galar'
  if (name.includes('hisuian')) return 'Forma Hisui'
  if (name.includes('paldean')) return 'Forma Paldea'
  return 'Forma Alternativa'
}

/** Forma alternativa pronta para o card do painel de variações. */
export function normalizeVariation(data) {
  const id = Number(data?.id)
  if (!Number.isInteger(id) || id <= 0) return null

  const artwork = data?.sprites?.other?.['official-artwork']?.front_default
  const name = typeof data?.name === 'string' ? data.name : ''

  return {
    id,
    name: name.replace(/-/g, ' '),
    sprite: firstString(artwork, data?.sprites?.front_default),
    types: Array.isArray(data?.types)
      ? data.types.map((entry) => entry?.type?.name).filter(Boolean)
      : [],
    variationType: classifyVariation(name),
  }
}
