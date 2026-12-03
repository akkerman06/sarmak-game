import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys, useApi } from '@/shared/api'

/** Зачисляет награды раунда и сразу обновляет шапку игрока. Общий для всех игр. */
export function useClaimRewards(roundId: string) {
  const api = useApi()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.claimRoundRewards(roundId),
    onSuccess: (player) => queryClient.setQueryData(queryKeys.me, player),
  })
}
