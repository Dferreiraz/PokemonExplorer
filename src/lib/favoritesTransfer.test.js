import { describe, expect, it } from 'vitest'
import {
  FAVORITES_EXPORT_VERSION,
  buildFavoritesExport,
  normalizeFavoriteIds,
  parseFavoritesImport,
} from './favoritesTransfer'

describe('normalizeFavoriteIds', () => {
  it('remove duplicados, ordena e aceita strings numéricas', () => {
    expect(normalizeFavoriteIds([25, '4', 25, '25', 1])).toEqual([1, 4, 25])
  })

  it('descarta IDs inválidos', () => {
    expect(normalizeFavoriteIds([0, -1, 1.5, 'abc', null, true, {}, [], ''])).toEqual([])
  })

  it('devolve vazio quando não é array', () => {
    expect(normalizeFavoriteIds(null)).toEqual([])
    expect(normalizeFavoriteIds('25')).toEqual([])
  })
})

describe('buildFavoritesExport', () => {
  it('monta o payload versionado com metadados', () => {
    expect(buildFavoritesExport([6, 25, '25', -2], '2026-12-23T00:00:00.000Z')).toEqual({
      version: FAVORITES_EXPORT_VERSION,
      exportedAt: '2026-12-23T00:00:00.000Z',
      ids: [6, 25],
    })
  })
})

describe('parseFavoritesImport', () => {
  it('valida e normaliza um arquivo exportado', () => {
    const parsed = parseFavoritesImport(
      JSON.stringify({ version: 1, exportedAt: '2026-12-23', ids: [25, '25', 1, 0, 'x'] }),
    )

    expect(parsed).toEqual({
      version: 1,
      exportedAt: '2026-12-23',
      ids: [1, 25],
    })
  })

  it('aceita a chave legada "favorites"', () => {
    expect(parseFavoritesImport({ favorites: [4, 7] }).ids).toEqual([4, 7])
  })

  it('rejeita JSON malformado', () => {
    expect(() => parseFavoritesImport('{ nope')).toThrow('O arquivo não é um JSON válido.')
  })

  it('rejeita formato que não é objeto', () => {
    expect(() => parseFavoritesImport('[1, 2]')).toThrow('Formato inválido')
    expect(() => parseFavoritesImport('null')).toThrow('Formato inválido')
  })

  it('rejeita versão não suportada', () => {
    expect(() => parseFavoritesImport({ version: 99, ids: [1] })).toThrow(
      'Versão de arquivo não suportada',
    )
  })

  it('rejeita arquivo sem a lista de ids', () => {
    expect(() => parseFavoritesImport({ version: 1 })).toThrow('campo "ids" ausente')
  })

  it('devolve lista vazia quando todos os IDs são inválidos', () => {
    expect(parseFavoritesImport({ version: 1, ids: ['x', 0, -5] }).ids).toEqual([])
  })
})
