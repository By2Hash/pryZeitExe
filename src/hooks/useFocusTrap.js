import { useEffect } from 'react'

/**
 * Mantiene el foco dentro de un panel modal (drawer) y lo devuelve al
 * elemento que lo abrió al cerrarse.
 */
export function useFocusTrap(ref, active) {
  useEffect(() => {
    if (!active || !ref.current) return undefined

    const node = ref.current
    const previouslyFocused = document.activeElement
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

    const focusables = () =>
      Array.from(node.querySelectorAll(selector)).filter(
        (element) => element.offsetWidth > 0 || element.offsetHeight > 0,
      )

    const first = focusables()[0]
    first?.focus()

    const onKeyDown = (event) => {
      if (event.key !== 'Tab') return
      const list = focusables()
      if (list.length === 0) return
      const firstElement = list[0]
      const lastElement = list[list.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    node.addEventListener('keydown', onKeyDown)
    return () => {
      node.removeEventListener('keydown', onKeyDown)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [ref, active])
}
