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

  const name = typeof data?.name === 'string' && data.name.trim() ? data.name.trim() : `pokemon-${id}`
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
      default: firstString(sprites.front_default),
      shiny: firstString(sprites.front_shiny),
    },
  }
}
