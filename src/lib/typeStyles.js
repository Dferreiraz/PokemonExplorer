/**
 * Mapas estáticos por tipo. Todas as classes são strings literais para que
 * o JIT do Tailwind gere exatamente o que é usado — nunca interpole
 * `bg-type-${name}`, que não seria detectado.
 */
export const TYPE_STYLES = {
  normal: {
    dot: 'bg-type-normal',
    badge: 'border-type-normal/40 bg-type-normal/15 text-cream',
    hover: 'group-hover:border-type-normal/50',
    glow: 'bg-type-normal/20',
  },
  fire: {
    dot: 'bg-type-fire',
    badge: 'border-type-fire/40 bg-type-fire/15 text-cream',
    hover: 'group-hover:border-type-fire/50',
    glow: 'bg-type-fire/20',
  },
  water: {
    dot: 'bg-type-water',
    badge: 'border-type-water/40 bg-type-water/15 text-cream',
    hover: 'group-hover:border-type-water/50',
    glow: 'bg-type-water/20',
  },
  electric: {
    dot: 'bg-type-electric',
    badge: 'border-type-electric/40 bg-type-electric/15 text-cream',
    hover: 'group-hover:border-type-electric/50',
    glow: 'bg-type-electric/20',
  },
  grass: {
    dot: 'bg-type-grass',
    badge: 'border-type-grass/40 bg-type-grass/15 text-cream',
    hover: 'group-hover:border-type-grass/50',
    glow: 'bg-type-grass/20',
  },
  ice: {
    dot: 'bg-type-ice',
    badge: 'border-type-ice/40 bg-type-ice/15 text-cream',
    hover: 'group-hover:border-type-ice/50',
    glow: 'bg-type-ice/20',
  },
  fighting: {
    dot: 'bg-type-fighting',
    badge: 'border-type-fighting/40 bg-type-fighting/15 text-cream',
    hover: 'group-hover:border-type-fighting/50',
    glow: 'bg-type-fighting/20',
  },
  poison: {
    dot: 'bg-type-poison',
    badge: 'border-type-poison/40 bg-type-poison/15 text-cream',
    hover: 'group-hover:border-type-poison/50',
    glow: 'bg-type-poison/20',
  },
  ground: {
    dot: 'bg-type-ground',
    badge: 'border-type-ground/40 bg-type-ground/15 text-cream',
    hover: 'group-hover:border-type-ground/50',
    glow: 'bg-type-ground/20',
  },
  flying: {
    dot: 'bg-type-flying',
    badge: 'border-type-flying/40 bg-type-flying/15 text-cream',
    hover: 'group-hover:border-type-flying/50',
    glow: 'bg-type-flying/20',
  },
  psychic: {
    dot: 'bg-type-psychic',
    badge: 'border-type-psychic/40 bg-type-psychic/15 text-cream',
    hover: 'group-hover:border-type-psychic/50',
    glow: 'bg-type-psychic/20',
  },
  bug: {
    dot: 'bg-type-bug',
    badge: 'border-type-bug/40 bg-type-bug/15 text-cream',
    hover: 'group-hover:border-type-bug/50',
    glow: 'bg-type-bug/20',
  },
  rock: {
    dot: 'bg-type-rock',
    badge: 'border-type-rock/40 bg-type-rock/15 text-cream',
    hover: 'group-hover:border-type-rock/50',
    glow: 'bg-type-rock/20',
  },
  ghost: {
    dot: 'bg-type-ghost',
    badge: 'border-type-ghost/40 bg-type-ghost/15 text-cream',
    hover: 'group-hover:border-type-ghost/50',
    glow: 'bg-type-ghost/20',
  },
  dragon: {
    dot: 'bg-type-dragon',
    badge: 'border-type-dragon/40 bg-type-dragon/15 text-cream',
    hover: 'group-hover:border-type-dragon/50',
    glow: 'bg-type-dragon/20',
  },
  dark: {
    dot: 'bg-type-dark',
    badge: 'border-type-dark/50 bg-type-dark/25 text-cream',
    hover: 'group-hover:border-type-dark/60',
    glow: 'bg-type-dark/30',
  },
  steel: {
    dot: 'bg-type-steel',
    badge: 'border-type-steel/40 bg-type-steel/15 text-cream',
    hover: 'group-hover:border-type-steel/50',
    glow: 'bg-type-steel/20',
  },
  fairy: {
    dot: 'bg-type-fairy',
    badge: 'border-type-fairy/40 bg-type-fairy/15 text-cream',
    hover: 'group-hover:border-type-fairy/50',
    glow: 'bg-type-fairy/20',
  },
}

const FALLBACK = TYPE_STYLES.normal

export function getTypeStyle(type) {
  return TYPE_STYLES[type] ?? FALLBACK
}
