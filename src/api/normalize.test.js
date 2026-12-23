import { describe, expect, it } from 'vitest'
import {
  describeEvolution,
  formatPokemonName,
  matchesQuery,
  normalizeEvolutionChain,
  normalizePokemon,
  normalizeSearchText,
  normalizeSpecies,
  normalizeTypeRelations,
  normalizeVariation,
  toIndexEntry,
} from './normalize'

describe('formatPokemonName', () => {
  it('aplica overrides e capitaliza nomes compostos', () => {
    expect(formatPokemonName('mr-mime')).toBe('Mr. Mime')
    expect(formatPokemonName('ho-oh')).toBe('Ho-Oh')
    expect(formatPokemonName('porygon-z')).toBe('Porygon-Z')
  })

  it('trata nomes com gênero e valores vazios', () => {
    expect(formatPokemonName('nidoran-f')).toBe('Nidoran ♀')
    expect(formatPokemonName('nidoran-m')).toBe('Nidoran ♂')
    expect(formatPokemonName('')).toBe('Desconhecido')
    expect(formatPokemonName(null)).toBe('Desconhecido')
  })
})

describe('normalizeSearchText', () => {
  it('remove acentos, apóstrofos e normaliza espaços', () => {
    expect(normalizeSearchText('Farfetch\u2019d')).toBe('farfetchd')
    expect(normalizeSearchText('Pokémon')).toBe('pokemon')
    expect(normalizeSearchText('  Mr.   Mime  ')).toBe('mr mime')
  })
})

describe('toIndexEntry e matchesQuery', () => {
  const mime = toIndexEntry('mr-mime', 122)
  const flabebe = toIndexEntry('flabebe', 669)

  it('monta a entrada leve do índice', () => {
    expect(mime).toEqual({
      id: 122,
      name: 'mr-mime',
      displayName: 'Mr. Mime',
      number: '0122',
      searchName: 'mr mime',
    })
  })

  it('rejeita entradas inválidas', () => {
    expect(toIndexEntry('pikachu', 0)).toBeNull()
    expect(toIndexEntry('', 25)).toBeNull()
  })

  it('busca por nome, nome compacto, número e acentos', () => {
    expect(matchesQuery(mime, 'mime')).toBe(true)
    expect(matchesQuery(mime, 'mr mime')).toBe(true)
    expect(matchesQuery(mime, 'mrmime')).toBe(true)
    expect(matchesQuery(mime, '122')).toBe(true)
    expect(matchesQuery(mime, '#122')).toBe(true)
    expect(matchesQuery(flabebe, 'flabébé')).toBe(true)
    expect(matchesQuery(mime, 'pikachu')).toBe(false)
  })
})

describe('normalizePokemon', () => {
  const raw = {
    id: 25,
    name: 'pikachu',
    height: 4,
    weight: 60,
    base_experience: 112,
    types: [{ slot: 1, type: { name: 'electric' } }],
    abilities: [
      { slot: 2, is_hidden: true, ability: { name: 'lightning-rod' } },
      { slot: 1, is_hidden: false, ability: { name: 'static' } },
    ],
    stats: [
      { base_stat: 35, stat: { name: 'speed' } },
      { base_stat: 55, stat: { name: 'hp' } },
      { base_stat: 40, stat: { name: 'defense' } },
      { base_stat: 90, stat: { name: 'special-attack' } },
      { base_stat: 50, stat: { name: 'special-defense' } },
      { base_stat: 55, stat: { name: 'attack' } },
      { base_stat: 999, stat: { name: 'desconhecida' } },
    ],
    sprites: {
      front_default: 'sprite.png',
      front_shiny: 'shiny.png',
      other: {
        'official-artwork': {
          front_default: 'art.png',
          front_shiny: 'art-shiny.png',
        },
      },
    },
  }

  it('normaliza métricas, tipos, stats, habilidades e sprites', () => {
    const pokemon = normalizePokemon(raw)

    expect(pokemon).toMatchObject({
      id: 25,
      name: 'pikachu',
      displayName: 'Pikachu',
      number: '0025',
      image: 'art.png',
      types: ['electric'],
      primaryType: 'electric',
      heightMeters: 0.4,
      weightKg: 6,
      baseExperience: 112,
      sprites: {
        artwork: 'art.png',
        artworkShiny: 'art-shiny.png',
        default: 'sprite.png',
        shiny: 'shiny.png',
      },
    })

    expect(pokemon.stats.map((stat) => stat.name)).toEqual([
      'hp',
      'attack',
      'defense',
      'special-attack',
      'special-defense',
      'speed',
    ])
    expect(pokemon.abilities).toEqual([
      { name: 'static', displayName: 'Static', isHidden: false },
      { name: 'lightning-rod', displayName: 'Lightning Rod', isHidden: true },
    ])
  })

  it('rejeita payload sem id válido', () => {
    expect(normalizePokemon({ id: 'x' })).toBeNull()
    expect(normalizePokemon(null)).toBeNull()
  })
})

describe('normalizeSpecies', () => {
  it('prefere pt-BR, limpa flavor text e formata geração/habitat', () => {
    const species = normalizeSpecies({
      genera: [
        { genus: 'Seed Pokémon', language: { name: 'en' } },
        { genus: 'Pokémon Semente', language: { name: 'pt' } },
      ],
      flavor_text_entries: [
        { flavor_text: 'English text', language: { name: 'en' } },
        {
          flavor_text: 'Uma semente\nfoi plantada\fno corpo.',
          language: { name: 'pt' },
        },
      ],
      generation: { name: 'generation-i' },
      habitat: { name: 'grassland' },
      capture_rate: 45,
    })

    expect(species).toEqual({
      genus: 'Pokémon Semente',
      flavorText: 'Uma semente foi plantada no corpo.',
      generation: 'i',
      generationLabel: 'Generation I',
      habitat: 'Grassland',
      captureRate: '45 / 255',
    })
  })

  it('degrada para valores padrão quando os dados faltam', () => {
    const species = normalizeSpecies({})
    expect(species.genus).toBe('—')
    expect(species.flavorText).toBe('Descrição não disponível.')
    expect(species.habitat).toBe('Desconhecido')
    expect(species.captureRate).toBe('—')
  })
})

describe('evolução', () => {
  const chain = {
    chain: {
      species: { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' },
      evolves_to: [
        {
          species: { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon-species/2/' },
          evolution_details: [{ trigger: { name: 'level-up' } }],
          evolves_to: [
            {
              species: { name: 'venusaur', url: 'https://pokeapi.co/api/v2/pokemon-species/3/' },
              evolution_details: [{ trigger: { name: 'level-up' }, item: { name: 'venusaurite' } }],
              evolves_to: [],
            },
          ],
        },
      ],
    },
  }

  it('descreve condições de evolução', () => {
    expect(describeEvolution({ trigger: { name: 'level-up' } })).toBe('Level up')
    expect(describeEvolution({ item: { name: 'thunder-stone' } })).toBe('Use thunder stone')
    expect(describeEvolution(null)).toBe('')
  })

  it('achata a cadeia em base + evoluções', () => {
    expect(normalizeEvolutionChain(chain)).toEqual({
      baseId: 1,
      baseName: 'bulbasaur',
      evolutions: [
        { id: 2, name: 'ivysaur', condition: 'Level up' },
        { id: 3, name: 'venusaur', condition: 'Use venusaurite' },
      ],
    })
  })
})

describe('normalizeTypeRelations', () => {
  it('une fraquezas/resistências e remove tipos que aparecem nos dois', () => {
    const relations = normalizeTypeRelations([
      {
        damage_relations: {
          double_damage_from: [{ name: 'water' }],
          half_damage_from: [{ name: 'electric' }],
        },
      },
      {
        damage_relations: {
          double_damage_from: [{ name: 'ground' }],
          half_damage_from: [{ name: 'water' }],
        },
      },
    ])

    expect(relations).toEqual({
      weak: ['ground'],
      resist: ['electric', 'water'],
    })
  })
})

describe('normalizeVariation', () => {
  it('classifica formas alternativas', () => {
    const variation = normalizeVariation({
      id: 10034,
      name: 'charizard-mega-x',
      sprites: { other: { 'official-artwork': { front_default: 'mega.png' } } },
      types: [{ type: { name: 'fire' } }, { type: { name: 'dragon' } }],
    })

    expect(variation).toEqual({
      id: 10034,
      name: 'charizard mega x',
      sprite: 'mega.png',
      types: ['fire', 'dragon'],
      variationType: 'Mega Evolução',
    })
  })

  it('descarta payload sem id válido', () => {
    expect(normalizeVariation({ id: 0 })).toBeNull()
  })
})
