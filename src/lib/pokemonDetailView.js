/**
 * Apresentação dos dados de detalhe: unidades legíveis, escala das barras
 * e opções de sprite. As classes das barras são strings literais para que o
 * Tailwind gere exatamente as 21 larguras usadas (0% a 100%, passo de 5%).
 */

/** Maior estatística-base possível nos jogos (HP de Blissey), usada como escala. */
export const STAT_MAX = 255

export const STAT_BAR_CLASSES = [
  'w-0',
  'w-[5%]',
  'w-[10%]',
  'w-[15%]',
  'w-[20%]',
  'w-[25%]',
  'w-[30%]',
  'w-[35%]',
  'w-[40%]',
  'w-[45%]',
  'w-[50%]',
  'w-[55%]',
  'w-[60%]',
  'w-[65%]',
  'w-[70%]',
  'w-[75%]',
  'w-[80%]',
  'w-[85%]',
  'w-[90%]',
  'w-[95%]',
  'w-full',
]

/** Percentual 0–100 arredondado para o passo de 5% mais próximo. */
export function getStatPercent(value) {
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return 0

  const percent = (numeric / STAT_MAX) * 100
  return Math.min(100, Math.max(5, Math.round(percent / 5) * 5))
}

export function getStatBarClass(value) {
  return STAT_BAR_CLASSES[getStatPercent(value) / 5] ?? STAT_BAR_CLASSES[0]
}

const METRIC_FORMATTER = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
})

export function formatHeight(meters) {
  const numeric = Number(meters)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  return `${METRIC_FORMATTER.format(numeric)} m`
}

export function formatWeight(kilograms) {
  const numeric = Number(kilograms)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  return `${METRIC_FORMATTER.format(numeric)} kg`
}

const SPRITE_OPTIONS = [
  { key: 'artwork', label: 'Arte oficial', shortLabel: 'Arte', field: 'artwork' },
  { key: 'default', label: 'Sprite padrão', shortLabel: 'Padrão', field: 'default' },
  { key: 'shiny', label: 'Sprite shiny', shortLabel: 'Shiny', field: 'shiny' },
]

/** Apenas imagens realmente presentes no objeto normalizado. */
export function getSpriteOptions(sprites) {
  return SPRITE_OPTIONS.filter(({ field }) => {
    const image = sprites?.[field]
    return typeof image === 'string' && image.length > 0
  }).map(({ field, ...option }) => ({ ...option, image: sprites[field] }))
}
