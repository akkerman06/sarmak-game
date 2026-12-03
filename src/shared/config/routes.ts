/** Все адреса приложения в одном месте, чтобы не собирать строки по коду. */
export const routes = {
  login: '/login',
  map: '/map',
  dictionary: '/dictionary',
  location: (locationId: string) => `/locations/${locationId}`,
  sarmakAwakening: (locationId: string, activityId: string) =>
    `/locations/${locationId}/sarmak-awakening/${activityId}`,
  matchingPairs: (locationId: string, activityId: string) =>
    `/locations/${locationId}/matching-pairs/${activityId}`,
} as const

export const routePatterns = {
  login: '/login',
  map: '/map',
  dictionary: '/dictionary',
  location: '/locations/:locationId',
  sarmakAwakening: '/locations/:locationId/sarmak-awakening/:activityId',
  matchingPairs: '/locations/:locationId/matching-pairs/:activityId',
} as const
