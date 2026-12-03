import { Navigate, useLocation, useNavigate } from 'react-router'
import { useSessionStore } from '@/entities/session'
import { LoginForm } from '@/features/auth'
import background from '@/shared/assets/screens/login/background.webp'
import characterMan from '@/shared/assets/screens/login/character-man@2x.webp'
import characterSarmak from '@/shared/assets/screens/login/character-sarmak@2x.webp'
import characterWoman from '@/shared/assets/screens/login/character-woman@2x.webp'
import logoRing from '@/shared/assets/screens/login/logo-ring@2x.png'
import logo from '@/shared/assets/screens/login/logo@2x.webp'
import { routes } from '@/shared/config/routes'
import { useStageBackdrop } from '@/shared/ui'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthorized = useSessionStore((state) => state.accessToken !== null)
  useStageBackdrop(background)

  const state = location.state as { from?: string } | null
  const destination = state?.from ?? routes.map

  if (isAuthorized) return <Navigate to={destination} replace />

  return (
    <main className={styles.page}>
      <img className={styles.background} src={background} alt="" draggable={false} />

      <img className={styles.man} src={characterMan} alt="" draggable={false} />
      <img className={styles.woman} src={characterWoman} alt="" draggable={false} />
      <img className={styles.sarmak} src={characterSarmak} alt="" draggable={false} />

      <img className={styles.logo} src={logo} alt="" draggable={false} />
      {/* Круговая подпись лежит поверх тёмного обода логотипа. */}
      <img
        className={styles.logoRing}
        src={logoRing}
        alt="RPG-игра Саьрмак. Изучай ингушский язык вместе с героями из нартского эпоса"
        draggable={false}
      />

      <LoginForm onSuccess={() => navigate(destination, { replace: true })} />
    </main>
  )
}
