import { site } from '../../site.config.js'
import { createApiProvider } from './apiProvider.js'
import { createMockProvider } from './mockProvider.js'

export function createCatalogProvider(options) {
  const { source, endpoint, pollInterval, mockInterval } = site.catalog

  if (source === 'api') {
    return createApiProvider({ endpoint, interval: pollInterval, ...options })
  }

  return createMockProvider({ interval: mockInterval, ...options })
}
