import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionStore } from '@/entities/session'
import { routes } from '@/shared/config/routes'

/** Пускает на вложенные маршруты только вошедшего игрока. */
export function RequireAuth() {
  const isAuthorized = useSessionStore((state) => state.accessToken !== null)
  const location = useLocation()

  if (!isAuthorized) {
    return <Navigate to={routes.login} replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
