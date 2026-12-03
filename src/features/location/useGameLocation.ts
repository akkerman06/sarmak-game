import { useQuery } from '@tanstack/react-query'
import { queryKeys, useApi } from '@/shared/api'

export function useGameLocation(locationId: string) {
  const api = useApi()
  return useQuery({
    queryKey: queryKeys.location(locationId),
    queryFn: () => api.getLocation(locationId),
  })
}
