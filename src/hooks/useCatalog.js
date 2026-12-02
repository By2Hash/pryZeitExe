import { useCallback, useEffect, useRef, useState } from 'react'
import { createCatalogProvider } from '../lib/catalog/createProvider.js'

const initialState = {
  status: 'loading',
  products: [],
  lastUpdated: null,
  source: 'mock',
  error: null,
}

export function useCatalog() {
  const [state, setState] = useState(initialState)
  const providerRef = useRef(null)

  useEffect(() => {
    const provider = createCatalogProvider({
      onData: ({ products, lastUpdated, source }) => {
        setState({ status: 'ready', products, lastUpdated, source, error: null })
      },
      onError: (error) => {
        setState((current) => ({
          ...current,
          status: current.products.length > 0 ? 'ready' : 'error',
          error: error?.message ?? 'No pudimos actualizar el catálogo',
        }))
      },
    })

    providerRef.current = provider
    provider.start()

    return () => {
      provider.stop()
      providerRef.current = null
    }
  }, [])

  const refresh = useCallback(() => providerRef.current?.refresh?.(), [])

  return { ...state, refresh }
}
