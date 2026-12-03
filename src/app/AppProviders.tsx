import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ApiContext, type ApiClient } from '@/shared/api'

interface AppProvidersProps {
  api: ApiClient
  queryClient: QueryClient
  children: ReactNode
}

/** Зависимости приложения. В тестах сюда передаются мок-клиент и свой кэш. */
export function AppProviders({ api, queryClient, children }: AppProvidersProps) {
  return (
    <ApiContext.Provider value={api}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ApiContext.Provider>
  )
}
