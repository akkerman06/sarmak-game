import type { ApiClient } from './client'

export interface ApiClientConfig {
  mode: 'mock' | 'http'
  baseUrl: string
  getAccessToken: () => string | null
  onUnauthorized: () => void
}

/**
 * Загружает нужную реализацию ApiClient отдельным чанком. Игрок с настоящим
 * backend не скачивает мок с демо-данными, а демо не тянет HTTP-клиент
 * и библиотеку проверки схем.
 */
export async function loadApiClient(config: ApiClientConfig): Promise<ApiClient> {
  if (config.mode === 'http') {
    const { createHttpClient } = await import('./http/httpClient')
    return createHttpClient({
      baseUrl: config.baseUrl,
      getAccessToken: config.getAccessToken,
      onUnauthorized: config.onUnauthorized,
    })
  }
  const { createMockClient } = await import('./mock/mockClient')
  return createMockClient({ getAccessToken: config.getAccessToken })
}
