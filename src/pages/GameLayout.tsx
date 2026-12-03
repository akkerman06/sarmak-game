import type { ReactNode } from 'react'
import { PlayerHud, usePlayer } from '@/entities/player'
import backImage from '@/shared/assets/ui/hud/button-back@2x.png'
import {
  AmbientProvider,
  IconButton,
  SceneBackground,
  ScreenTitle,
  useStageBackdrop,
} from '@/shared/ui'
import type { SceneConfig } from '@/widgets/scenes'
import styles from './GameLayout.module.css'

interface GameLayoutProps {
  title?: string
  /** Живой фон экрана: иллюстрация, частицы, декор. */
  scene: SceneConfig
  onBack?: () => void
  children: ReactNode
}

/** Общий каркас игровых экранов: живой фон, шапка игрока, заголовок, «назад». */
export function GameLayout({ title, scene, onBack, children }: GameLayoutProps) {
  const player = usePlayer()
  useStageBackdrop(scene.background.blur)
  const { Decor } = scene

  return (
    <main className={styles.layout}>
      <SceneBackground image={scene.background} effects={scene.effects} depth={scene.depth}>
        {Decor ? <Decor /> : null}
      </SceneBackground>
      <AmbientProvider layers={scene.particles}>
        {player.data ? <PlayerHud player={player.data} /> : null}
        {onBack ? (
          <IconButton image={backImage} label="Назад" x={28} y={165} onClick={onBack} />
        ) : null}
        {title ? <ScreenTitle>{title}</ScreenTitle> : null}
        {children}
      </AmbientProvider>
    </main>
  )
}
