import { useState } from 'react'
import { createBrowserRouter, createMemoryRouter, RouterProvider } from 'react-router'
import { getAccessToken, useSessionStore } from '@/entities/session'
import { createApiClient } from '@/shared/api'
import { env } from '@/shared/config/env'
import { AppProviders } from './AppProviders'
import { createQueryClient } from './queryClient'
import { appRoutes } from './routes'

const router =
  env.routerMode === 'memory' ? createMemoryRouter(appRoutes) : createBrowserRouter(appRoutes)

export function App() {
  const [queryClient] = useState(createQueryClient)
  const [api] = useState(() =>
    createApiClient({
      mode: env.apiMode,
      baseUrl: env.apiBaseUrl,
      getAccessToken,
      onUnauthorized: () => {
        useSessionStore.getState().clear()
        queryClient.clear()
      },
    }),
  )

  return (
    <AppProviders api={api} queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
