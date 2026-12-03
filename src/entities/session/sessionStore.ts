import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SessionState {
  accessToken: string | null
  setAccessToken: (token: string) => void
  clear: () => void
}

/**
 * Хранит только токен доступа. Данные игрока живут в кэше запросов
 * (см. entities/player), чтобы у них был один источник правды.
 *
 * Для продакшена токен лучше перенести в httpOnly-cookie на стороне backend,
 * тогда это хранилище сведётся к флагу «игрок вошёл».
 */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      setAccessToken: (accessToken) => set({ accessToken }),
      clear: () => set({ accessToken: null }),
    }),
    { name: 'sarmak.session' },
  ),
)

export const getAccessToken = () => useSessionStore.getState().accessToken
