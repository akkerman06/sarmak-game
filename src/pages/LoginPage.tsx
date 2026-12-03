import { Navigate, useLocation, useNavigate } from 'react-router'
import { MAP_NODES_IMAGE } from '@/features/map'
import { useSessionStore } from '@/entities/session'
import { LoginForm } from '@/features/auth'
import characterMan from '@/shared/assets/screens/login/character-man@2x.webp'
import characterSarmak from '@/shared/assets/screens/login/character-sarmak@2x.webp'
import characterWoman from '@/shared/assets/screens/login/character-woman@2x.webp'
import logoRing from '@/shared/assets/screens/login/logo-ring@2x.png'
import logo from '@/shared/assets/screens/login/logo@2x.webp'
import { routes } from '@/shared/config/routes'
import { AmbientProvider, SceneBackground, useStageBackdrop, useWarmUp } from '@/shared/ui'
import { loginScene, mapScene } from '@/widgets/scenes'
import styles from './LoginPage.module.css'

const { Decor } = loginScene

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthorized = useSessionStore((state) => state.accessToken !== null)
  useStageBackdrop(loginScene.background.blur)
  // Пока игрок вводит почту и пароль, готовим карту.
  useWarmUp(() => import('./MapPage'), [mapScene.background, MAP_NODES_IMAGE])

  const state = location.state as { from?: string } | null
  const destination = state?.from ?? routes.map

  if (isAuthorized) return <Navigate to={destination} replace />

  return (
    <main className={styles.page}>
      <SceneBackground
        image={loginScene.background}
        effects={loginScene.effects}
        depth={loginScene.depth}
      >
        {Decor ? <Decor /> : null}
      </SceneBackground>

      <AmbientProvider layers={loginScene.particles}>
        {/* Герои стоят ближе к зрителю, поэтому смещаются за указателем сильнее фона. */}
        <div className={styles.heroes} aria-hidden="true">
          <img className={styles.man} src={characterMan} alt="" draggable={false} />
          <img className={styles.woman} src={characterWoman} alt="" draggable={false} />
          <span className={styles.lantern} />
          <img className={styles.sarmak} src={characterSarmak} alt="" draggable={false} />
        </div>

        <div className={styles.emblem}>
          <span className={styles.halo} aria-hidden="true" />
          <img className={styles.logo} src={logo} alt="" draggable={false} />
          {/* Круговая подпись лежит поверх тёмного обода логотипа и медленно вращается. */}
          <img
            className={styles.logoRing}
            src={logoRing}
            alt="RPG-игра Саьрмак. Изучай ингушский язык вместе с героями из нартского эпоса"
            draggable={false}
          />
        </div>

        <LoginForm
          onSuccess={() => navigate(destination, { replace: true, viewTransition: true })}
        />
      </AmbientProvider>
    </main>
  )
}
