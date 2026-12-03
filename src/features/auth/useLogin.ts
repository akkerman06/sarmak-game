import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/entities/session'
import { queryKeys, useApi, type LoginCredentials } from '@/shared/api'

export function useLogin() {
  const api = useApi()
  const queryClient = useQueryClient()
  const setAccessToken = useSessionStore((state) => state.setAccessToken)

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => api.login(credentials),
    onSuccess: ({ accessToken, player }) => {
      setAccessToken(accessToken)
      // Профиль пришёл вместе с токеном, отдельный запрос не нужен.
      queryClient.setQueryData(queryKeys.me, player)
    },
  })
}
