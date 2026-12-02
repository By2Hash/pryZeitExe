import { useEffect } from 'react'

/** Evita el scroll del fondo cuando hay un panel abierto. */
export function useLockScroll(active) {
  useEffect(() => {
    if (!active) return undefined

    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [active])
}
