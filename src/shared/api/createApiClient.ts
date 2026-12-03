import type { ApiClient } from './client'
import { createHttpClient } from './http/httpClient'
import { createMockClient } from './mock/mockClient'

export interface ApiClientConfig {
  mode: 'mock' | 'http'
  baseUrl: string
  getAccessToken: () => string | null
  onUnauthorized: () => void
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  if (config.mode === 'http') {
    return createHttpClient({
      baseUrl: config.baseUrl,
      getAccessToken: config.getAccessToken,
      onUnauthorized: config.onUnauthorized,
    })
  }
  return createMockClient({ getAccessToken: config.getAccessToken })
}
