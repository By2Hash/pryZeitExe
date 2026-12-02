/**
 * Fuente de catálogo de producción.
 *
 * Habla con /api/products (Cloudflare Pages Function + D1), usa ETag para
 * evitar transferir el catálogo sin cambios, pausa el polling cuando la
 * pestaña está oculta y reintenta con backoff si hay errores.
 */
export function createApiProvider({
  endpoint = '/api/products',
  interval = 30_000,
  onData,
  onError,
} = {}) {
  let timer = null
  let stopped = true
  let etag = null
  let backoff = 1
  let controller = null

  const schedule = (delay) => {
    window.clearTimeout(timer)
    if (stopped) return
    timer = window.setTimeout(load, Math.min(delay, 120_000))
  }

  async function load() {
    if (stopped) return
    if (document.visibilityState === 'hidden') {
      schedule(interval)
      return
    }

    controller?.abort()
    controller = new AbortController()

    try {
      const response = await fetch(endpoint, {
        headers: etag ? { 'If-None-Match': etag } : undefined,
        signal: controller.signal,
        cache: 'no-cache',
      })

      if (response.status === 304) {
        backoff = 1
        schedule(interval)
        return
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      etag = response.headers.get('ETag') ?? etag
      const data = await response.json()

      onData?.({
        products: data.products ?? [],
        lastUpdated: data.updatedAt ? new Date(data.updatedAt).getTime() : Date.now(),
        source: 'api',
      })

      backoff = 1
      schedule(interval)
    } catch (error) {
      if (error?.name === 'AbortError') return
      onError?.(error)
      backoff = Math.min(backoff * 2, 8)
      schedule(interval * backoff)
    }
  }

  const onVisibility = () => {
    if (document.visibilityState === 'visible') {
      window.clearTimeout(timer)
      load()
    }
  }

  return {
    start() {
      if (!stopped) return
      stopped = false
      document.addEventListener('visibilitychange', onVisibility)
      load()
    },
    stop() {
      stopped = true
      controller?.abort()
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    },
    refresh() {
      etag = null
      load()
    },
  }
}
