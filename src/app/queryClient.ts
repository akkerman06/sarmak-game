import { QueryClient } from '@tanstack/react-query'
import { isApiError } from '@/shared/api'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // Повторяем запрос только при сбое сети. Ошибки вроде 401 и 404 повтор не исправит.
        retry: (failureCount, error) =>
          failureCount < 2 && isApiError(error) && error.code === 'network',
      },
    },
  })
}
