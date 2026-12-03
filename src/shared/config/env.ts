export type ApiMode = 'mock' | 'http'
export type RouterMode = 'browser' | 'memory'

function readApiMode(): ApiMode {
  return import.meta.env.VITE_API_MODE === 'http' ? 'http' : 'mock'
}

/**
 * memory нужен там, где у страницы нет своего адреса: встроенные превью
 * и песочницы. В обычном браузере используется browser.
 */
function readRouterMode(): RouterMode {
  return import.meta.env.VITE_ROUTER === 'memory' ? 'memory' : 'browser'
}

export const env = {
  apiMode: readApiMode(),
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1',
  routerMode: readRouterMode(),
} as const
