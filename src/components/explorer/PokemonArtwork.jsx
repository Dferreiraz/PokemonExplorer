import { useState } from 'react'
import { ImageOff } from '../common/Icons'
import { cn } from '../../lib/cn'

/**
 * Imagem com fallback compartilhado entre o card e o modal.
 * O skeleton e o estado quebrado usam o mesmo espaço do `className`.
 */
export function PokemonArtwork({
  image,
  name,
  alt,
  failed = false,
  loading = false,
  className,
  imageClassName,
  fallbackClassName,
  loadingAttr = 'lazy',
  onError,
}) {
  const [brokenImage, setBrokenImage] = useState(null)
  const isBroken = Boolean(image) && brokenImage === image

  if (loading) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'animate-pulse rounded-full bg-ink-700/70 motion-reduce:animate-none',
          className,
        )}
      />
    )
  }

  if (!image || isBroken) {
    return (
      <div
        className={cn('flex flex-col items-center justify-center gap-1.5 text-muted', className)}
      >
        <ImageOff aria-hidden="true" className="h-7 w-7" />
        <span className={cn('text-2xs', fallbackClassName)}>
          {failed ? 'Falha ao carregar' : 'Imagem indisponível'}
        </span>
      </div>
    )
  }

  return (
    <img
      src={image}
      alt={alt ?? `Arte oficial de ${name}`}
      loading={loadingAttr}
      decoding="async"
      onError={() => {
        setBrokenImage(image)
        onError?.()
      }}
      className={cn('object-contain', className, imageClassName)}
    />
  )
}
