import { useCallback, useEffect, useRef, useState } from 'react'

async function writeToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Cai no fallback abaixo (permissão negada ou contexto não seguro).
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

/**
 * Copia um texto e devolve `idle | copied | error` por alguns segundos,
 * permitindo feedback visual e anúncio acessível sem duplicar lógica.
 */
export function useCopyLink(resetMs = 2200) {
  const [status, setStatus] = useState('idle')
  const timerRef = useRef(null)

  useEffect(
    () => () => {
      clearTimeout(timerRef.current)
    },
    [],
  )

  const copy = useCallback(
    async (text) => {
      clearTimeout(timerRef.current)
      const copied = await writeToClipboard(text)
      setStatus(copied ? 'copied' : 'error')
      timerRef.current = setTimeout(() => setStatus('idle'), resetMs)
      return copied
    },
    [resetMs],
  )

  return { status, copy }
}
