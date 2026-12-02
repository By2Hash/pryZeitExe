import { useEffect, useState } from 'react'

/** Reloj compartido para refrescar los "hace X" sin recargar datos. */
export function useTicker(interval = 20_000) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), interval)
    return () => window.clearInterval(timer)
  }, [interval])

  return now
}
