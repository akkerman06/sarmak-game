import type { QueryClient } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import type { ApiClient } from '@/shared/api'
import { AppProviders } from './AppProviders'
import type { AppRouter } from './router'

interface AppProps {
  api: ApiClient
  queryClient: QueryClient
  router: AppRouter
}

export function App({ api, queryClient, router }: AppProps) {
  return (
    <AppProviders api={api} queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
