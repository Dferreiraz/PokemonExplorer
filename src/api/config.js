/**
 * Configuração central da camada de dados.
 * Nenhum componente visual deve conhecer URLs da PokéAPI.
 */
export const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'https://pokeapi.co/api/v2'

/** Tempo máximo de uma requisição individual antes de abortar. */
export const REQUEST_TIMEOUT_MS = 12000

/**
 * A PokéAPI numera formas alternativas a partir de 10001. IDs abaixo disso
 * pertencem às espécies da Pokédex nacional.
 */
export const MAX_SPECIES_ID = 10000

/** Última espécie navegável no modo Pokédex retrô. */
export const MAX_POKEDEX_ID = 1025

/** Quantidade de cards carregados por vez na grade. */
export const PAGE_SIZE = 24

/** Quantas requisições de detalhe podem ficar em voo ao mesmo tempo. */
export const DETAIL_CONCURRENCY = 6

/** Tempo de vida das respostas em memória. */
export const CACHE_TTL_MS = 10 * 60 * 1000

/** Espera antes de aplicar o texto digitado na busca. */
export const SEARCH_DEBOUNCE_MS = 300
