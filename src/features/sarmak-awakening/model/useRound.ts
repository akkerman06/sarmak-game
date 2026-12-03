import { useMutation, useQuery } from '@tanstack/react-query'
import { queryKeys, useApi, type RoundStats } from '@/shared/api'

/** Запрашивает новый раунд. Номер попытки в ключе даёт свежий раунд по «Начать заново». */
export function useAwakeningRound(activityId: string, attempt: number) {
  const api = useApi()
  return useQuery({
    queryKey: [...queryKeys.sarmakAwakeningRound(activityId), attempt],
    queryFn: () => api.startSarmakAwakening(activityId),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

export function useCompleteAwakening(roundId: string) {
  const api = useApi()
  return useMutation({
    mutationFn: (stats: RoundStats) => api.completeSarmakAwakening(roundId, stats),
  })
}
