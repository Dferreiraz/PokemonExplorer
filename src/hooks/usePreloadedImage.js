import { useEffect, useState } from 'react'

/**
 * Mantém a imagem anterior visível enquanto a nova é baixada em memória.
 * Só troca o `src` exibido quando o navegador já decodificou a nova imagem,
 * evitando o "pisca" de espaço vazio sem remontar o `<img>`.
 */
export function usePreloadedImage(src) {
  const [displayed, setDisplayed] = useState(src)
  // Derivado: enquanto o `src` novo não terminou de baixar, mostramos o antigo.
  const isLoading = Boolean(src) && src !== displayed
  const image = src ? displayed : null

  useEffect(() => {
    if (!src || src === displayed) return undefined

    let cancelled = false
    const preload = new Image()
    preload.src = src

    const finish = () => {
      if (cancelled) return
      setDisplayed(src)
    }

    if (preload.complete) {
      // Fora do corpo síncrono do efeito, evitando renders em cascata.
      queueMicrotask(finish)
    } else {
      preload.onload = finish
      preload.onerror = finish
    }

    return () => {
      cancelled = true
      preload.onload = null
      preload.onerror = null
    }
  }, [src, displayed])

  return { image, isLoading }
}
