import { MAX_SPECIES_ID } from '../api'

/**
 * Interpreta o parâmetro `?pokemon=`. Só aceita números inteiros positivos
 * dentro do intervalo de espécies; qualquer outro valor é tratado como
 * link inválido e removido da URL.
 */
export function parsePokemonId(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null

  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0 || id >= MAX_SPECIES_ID) return null

  return id
}
