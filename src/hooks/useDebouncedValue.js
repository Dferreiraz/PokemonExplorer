import { useEffect, useState } from 'react'

/** Atrasa a propagação de um valor para evitar trabalho a cada tecla. */
export function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
