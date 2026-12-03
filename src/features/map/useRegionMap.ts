import { useQuery } from '@tanstack/react-query'
import { queryKeys, useApi } from '@/shared/api'

export function useRegionMap() {
  const api = useApi()
  return useQuery({ queryKey: queryKeys.regionMap, queryFn: () => api.getRegionMap() })
}
