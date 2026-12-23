/**
 * Formato de exportação/importação dos favoritos.
 *
 * O arquivo é intencionalmente simples e versionado:
 * { "version": 1, "exportedAt": "ISO", "ids": [1, 4, 25] }
 */
export const FAVORITES_EXPORT_VERSION = 1

/**
 * Aceita apenas IDs inteiros positivos, remove duplicados e ordena.
 * Valores inválidos (string não numérica, boolean, null, fração, 0, negativo)
 * são ignorados em vez de derrubar a importação inteira.
 */
export function normalizeFavoriteIds(values) {
  if (!Array.isArray(values)) return []

  const seen = new Set()
  const ids = []

  values.forEach((value) => {
    if (typeof value !== 'number' && typeof value !== 'string') return

    const id = Number(value)
    if (!Number.isInteger(id) || id <= 0 || seen.has(id)) return

    seen.add(id)
    ids.push(id)
  })

  return ids.sort((a, b) => a - b)
}

export function buildFavoritesExport(ids, exportedAt = new Date().toISOString()) {
  return {
    version: FAVORITES_EXPORT_VERSION,
    exportedAt,
    ids: normalizeFavoriteIds(ids),
  }
}

/**
 * Valida o arquivo importado e devolve o payload normalizado.
 * Erros de formato/versão são explícitos para a UI mostrar uma mensagem útil;
 * IDs inválidos dentro de uma lista válida são apenas descartados.
 */
export function parseFavoritesImport(raw) {
  let payload

  try {
    payload = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    throw new Error('O arquivo não é um JSON válido.')
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Formato inválido: esperado um objeto JSON.')
  }

  if (payload.version != null && payload.version !== FAVORITES_EXPORT_VERSION) {
    throw new Error(`Versão de arquivo não suportada: ${payload.version}.`)
  }

  const candidate = Array.isArray(payload.ids)
    ? payload.ids
    : Array.isArray(payload.favorites)
      ? payload.favorites
      : null

  if (!candidate) {
    throw new Error('Formato inválido: campo "ids" ausente.')
  }

  return {
    version: payload.version ?? FAVORITES_EXPORT_VERSION,
    exportedAt: typeof payload.exportedAt === 'string' ? payload.exportedAt : null,
    ids: normalizeFavoriteIds(candidate),
  }
}
