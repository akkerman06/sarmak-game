/** Все адреса приложения в одном месте, чтобы не собирать строки по коду. */
export const routes = {
  login: '/login',
  map: '/map',
  location: (locationId: string) => `/locations/${locationId}`,
  matchingPairs: (locationId: string, activityId: string) =>
    `/locations/${locationId}/matching-pairs/${activityId}`,
} as const

export const routePatterns = {
  login: '/login',
  map: '/map',
  location: '/locations/:locationId',
  matchingPairs: '/locations/:locationId/matching-pairs/:activityId',
} as const
