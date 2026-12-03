export type ApiMode = 'mock' | 'http'

function readApiMode(): ApiMode {
  return import.meta.env.VITE_API_MODE === 'http' ? 'http' : 'mock'
}

export const env = {
  apiMode: readApiMode(),
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1',
} as const
