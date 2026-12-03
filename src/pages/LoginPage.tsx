import { Navigate, useLocation, useNavigate } from 'react-router'
import { useSessionStore } from '@/entities/session'
import { LoginForm } from '@/features/auth'
import { routes } from '@/shared/config/routes'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthorized = useSessionStore((state) => state.accessToken !== null)

  const state = location.state as { from?: string } | null
  const destination = state?.from ?? routes.map

  if (isAuthorized) return <Navigate to={destination} replace />

  return (
    <main className={styles.page}>
      <LoginForm onSuccess={() => navigate(destination, { replace: true })} />
    </main>
  )
}
