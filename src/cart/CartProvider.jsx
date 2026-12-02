import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useToast } from '../components/toastContext.js'
import { CartContext } from './context.js'

const STORAGE_KEY = 'zeit.cart.v1'

function readItems() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((item) => item && typeof item.id === 'string' && Number.isFinite(item.qty))
      .map((item) => ({ id: item.id, qty: Math.max(1, Math.floor(item.qty)) }))
  } catch {
    return []
  }
}

export function CartProvider({ products, children }) {
  const toast = useToast()
  const [items, setItems] = useState(readItems)
  const [isOpen, setIsOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const itemsRef = useRef(items)
  const warnedRef = useRef('')

  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  )

  const commit = useCallback(
    (next) => {
      // Nunca guardamos líneas que el stock ya no permite.
      const cleaned = next.filter((item) => {
        const product = productsById.get(item.id)
        return product && product.stock > 0 && item.qty > 0
      })
      itemsRef.current = cleaned
      setItems(cleaned)
    },
    [productsById],
  )

  /**
   * El stock manda: el carrito que se muestra (y se guarda) se corrige solo
   * cuando un producto se agota o baja de unidades disponible. Así nunca se
   * arma un pedido que la dueña no pueda cumplir.
   */
  const enriched = useMemo(() => {
    const result = []
    for (const item of items) {
      const product = productsById.get(item.id)
      if (!product || product.stock <= 0) continue
      result.push({ ...item, qty: Math.min(item.qty, product.stock), product })
    }
    return result
  }, [items, productsById])

  useEffect(() => {
    // Sin catálogo todavía no tocamos lo guardado, para no vaciar el carrito al cargar.
    if (products.length === 0) return

    const normalized = enriched.map(({ id, qty }) => ({ id, qty }))
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
    } catch {
      /* almacenamiento no disponible */
    }

    const removed = []
    const adjusted = []

    for (const item of items) {
      const current = enriched.find((entry) => entry.id === item.id)
      if (!current) {
        removed.push(productsById.get(item.id)?.name ?? 'Un producto')
        continue
      }
      if (current.qty < item.qty) {
        adjusted.push({ name: current.product.name, stock: current.qty })
      }
    }

    if (removed.length === 0 && adjusted.length === 0) return

    // Evita repetir el mismo aviso en cada actualización de stock.
    const signature = `${removed.join('|')}#${adjusted.map((item) => `${item.name}:${item.stock}`).join('|')}`
    if (signature === warnedRef.current) return
    warnedRef.current = signature

    if (removed.length > 0) {
      toast.push(
        removed.length === 1
          ? `${removed[0]} se agotó y salió del carrito`
          : `${removed.length} productos se agotaron y salieron del carrito`,
        { tone: 'warn', duration: 6500 },
      )
    }

    const [first] = adjusted
    if (first) {
      toast.push(
        adjusted.length === 1
          ? `Ajustamos "${first.name}": ${first.stock === 1 ? 'queda 1 unidad' : `quedan ${first.stock} unidades`}`
          : `Ajustamos ${adjusted.length} productos al stock disponible`,
        { tone: 'warn', duration: 6500 },
      )
    }
  }, [items, enriched, productsById, products.length, toast])

  const add = useCallback(
    (product, qty = 1) => {
      if (!product || product.stock <= 0) {
        toast.push(`${product?.name ?? 'Ese producto'} está agotado`, { tone: 'warn' })
        return false
      }

      const previous = itemsRef.current
      const current = previous.find((item) => item.id === product.id)
      const available = product.stock - (current?.qty ?? 0)

      if (available <= 0) {
        toast.push(`Ya tenés todas las unidades disponibles de ${product.name}`, {
          tone: 'warn',
        })
        return false
      }

      const amount = Math.min(qty, available)
      const next = current
        ? previous.map((item) =>
            item.id === product.id ? { ...item, qty: item.qty + amount } : item,
          )
        : [...previous, { id: product.id, qty: amount }]

      commit(next)
      toast.push(`${product.name} agregado al carrito`, {
        action: { label: 'Ver carrito', onClick: () => setIsOpen(true) },
      })
      return true
    },
    [commit, toast],
  )

  const setQty = useCallback(
    (id, qty) => {
      const product = productsById.get(id)
      const max = product?.stock ?? 1
      const next = Math.min(Math.max(0, qty), max)

      if (next <= 0) {
        commit(itemsRef.current.filter((item) => item.id !== id))
        return
      }

      commit(itemsRef.current.map((item) => (item.id === id ? { ...item, qty: next } : item)))
    },
    [commit, productsById],
  )

  const remove = useCallback(
    (id) => {
      commit(itemsRef.current.filter((item) => item.id !== id))
    },
    [commit],
  )

  const clear = useCallback(() => commit([]), [commit])

  const open = useCallback(() => {
    setIsCheckoutOpen(false)
    setIsOpen(true)
  }, [])

  const close = useCallback(() => setIsOpen(false), [])

  const openCheckout = useCallback(() => {
    setIsOpen(false)
    setIsCheckoutOpen(true)
  }, [])

  const closeCheckout = useCallback(() => setIsCheckoutOpen(false), [])

  const value = useMemo(() => {
    const count = enriched.reduce((total, item) => total + item.qty, 0)
    const subtotal = enriched.reduce((total, item) => total + item.product.price * item.qty, 0)

    return {
      items: enriched,
      count,
      subtotal,
      isOpen,
      isCheckoutOpen,
      add,
      setQty,
      remove,
      clear,
      open,
      close,
      openCheckout,
      closeCheckout,
    }
  }, [
    enriched,
    isOpen,
    isCheckoutOpen,
    add,
    setQty,
    remove,
    clear,
    open,
    close,
    openCheckout,
    closeCheckout,
  ])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
