import productsData from '../../data/products.json'

const STOCK_KEY = 'zeit.mock.stock.v1'
const CHANNEL_NAME = 'zeit.catalog'
const RESTOCKABLE_BELOW = 4

function readStock() {
  try {
    return JSON.parse(window.localStorage.getItem(STOCK_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function writeStock(stock) {
  try {
    window.localStorage.setItem(STOCK_KEY, JSON.stringify(stock))
  } catch {
    /* modo privado: seguimos en memoria */
  }
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

/**
 * Fuente de catálogo para la demo.
 *
 * Usa products.json y simula movimientos de stock cada `interval` ms
 * (ventas y reposiciones) para que se pueda ver el catálogo actualizándose
 * en vivo, sin backend. El estado simulado se guarda en localStorage y se
 * sincroniza entre pestañas con BroadcastChannel.
 */
export function createMockProvider({ interval = 45_000, onData, onError } = {}) {
  const base = productsData
  const stock = readStock()
  let timer = null
  let channel = null
  let stopped = true

  const snapshot = () =>
    base.map((product) => ({
      ...product,
      stock: Math.max(0, stock[product.id] ?? product.stock),
    }))

  const emit = () => {
    onData?.({
      products: snapshot(),
      lastUpdated: Date.now(),
      source: 'mock',
    })
  }

  const persist = () => {
    writeStock(stock)
    try {
      channel?.postMessage({ stock })
    } catch {
      /* canal cerrado */
    }
  }

  const simulate = () => {
    const current = snapshot()
    const available = current.filter((product) => product.stock > 0)
    const soldOut = current.filter((product) => product.stock === 0)
    const totalAvailable = current.reduce((total, product) => total + product.stock, 0)

    try {
      if (soldOut.length > 0 && (totalAvailable < RESTOCKABLE_BELOW || Math.random() < 0.3)) {
        const product = pick(soldOut)
        stock[product.id] = 1 + Math.floor(Math.random() * 4)
      } else if (available.length > 0 && Math.random() < 0.75) {
        const product = pick(available)
        stock[product.id] = product.stock - 1
      } else {
        return
      }
      persist()
      emit()
    } catch (error) {
      onError?.(error)
    }
  }

  return {
    start() {
      if (!stopped) return
      stopped = false

      if ('BroadcastChannel' in window) {
        channel = new BroadcastChannel(CHANNEL_NAME)
        channel.onmessage = (event) => {
          Object.assign(stock, event.data?.stock ?? {})
          emit()
        }
      }

      emit()
      timer = window.setInterval(simulate, interval)
    },
    stop() {
      stopped = true
      window.clearInterval(timer)
      timer = null
      channel?.close()
      channel = null
    },
    refresh: emit,
  }
}
