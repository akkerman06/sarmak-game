import { Navigate, type RouteObject } from 'react-router'
import { RequireAuth } from '@/features/auth'
import { routePatterns, routes } from '@/shared/config/routes'
import { RootFallback, RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

type PageModule = { default: React.ComponentType }

/** Каждый экран грузится отдельным чанком, когда игрок до него доходит. */
const page = (load: () => Promise<PageModule>) => async () => ({
  Component: (await load()).default,
})

export const appRoutes: RouteObject[] = [
  {
    element: <RootLayout />,
    HydrateFallback: RootFallback,
    ErrorBoundary: RouteError,
    children: [
      { path: routePatterns.login, lazy: page(() => import('@/pages/LoginPage')) },
      {
        element: <RequireAuth />,
        children: [
          { path: routePatterns.map, lazy: page(() => import('@/pages/MapPage')) },
          { path: routePatterns.dictionary, lazy: page(() => import('@/pages/DictionaryPage')) },
          { path: routePatterns.location, lazy: page(() => import('@/pages/LocationPage')) },
          {
            path: routePatterns.sarmakAwakening,
            lazy: page(() => import('@/pages/SarmakAwakeningPage')),
          },
          {
            path: routePatterns.matchingPairs,
            lazy: page(() => import('@/pages/MatchingPairsPage')),
          },
        ],
      },
      { path: '*', element: <Navigate to={routes.map} replace /> },
    ],
  },
]
