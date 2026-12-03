import { useMutation, useQuery } from '@tanstack/react-query'
import { queryKeys, useApi, type RoundStats } from '@/shared/api'

/**
 * Запрашивает у backend новый раунд. Номер попытки входит в ключ,
 * поэтому «Начать заново» получает свежий набор слов.
 */
export function useMatchingPairsRound(activityId: string, attempt: number) {
  const api = useApi()
  return useQuery({
    queryKey: [...queryKeys.matchingPairsRound(activityId), attempt],
    queryFn: () => api.startMatchingPairs(activityId),
    // Раунд создаётся на сервере один раз и не должен перезапрашиваться сам.
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

export function useCompleteRound(roundId: string) {
  const api = useApi()
  return useMutation({
    mutationFn: (stats: RoundStats) => api.completeMatchingPairs(roundId, stats),
  })
}
