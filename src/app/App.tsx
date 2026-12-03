import { Suspense, use } from 'react'
import { createBrowserRouter, createMemoryRouter, RouterProvider } from 'react-router'
import { getAccessToken, useSessionStore } from '@/entities/session'
import { loadApiClient } from '@/shared/api'
import { env } from '@/shared/config/env'
import { AppProviders } from './AppProviders'
import { createQueryClient } from './queryClient'
import { RootFallback } from './RootLayout'
import { appRoutes } from './routes'

const router =
  env.routerMode === 'memory' ? createMemoryRouter(appRoutes) : createBrowserRouter(appRoutes)

const queryClient = createQueryClient()

// Клиент API грузится отдельным чанком. Загрузка стартует сразу при запуске,
// одновременно с кодом первого экрана, поэтому игрок её не ждёт.
const apiReady = loadApiClient({
  mode: env.apiMode,
  baseUrl: env.apiBaseUrl,
  getAccessToken,
  onUnauthorized: () => {
    useSessionStore.getState().clear()
    queryClient.clear()
  },
})

export function App() {
  return (
    <Suspense fallback={<RootFallback />}>
      <Ready />
    </Suspense>
  )
}

function Ready() {
  const api = use(apiReady)

  return (
    <AppProviders api={api} queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
