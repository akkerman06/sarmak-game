import { useQuery } from '@tanstack/react-query'
import { queryKeys, useApi } from '@/shared/api'

/** Профиль текущего игрока. Источник данных для шапки на всех экранах. */
export function usePlayer() {
  const api = useApi()
  return useQuery({ queryKey: queryKeys.me, queryFn: () => api.getMe() })
}
