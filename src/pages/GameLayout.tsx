import type { ReactNode } from 'react'
import { PlayerHud, usePlayer } from '@/entities/player'
import backImage from '@/shared/assets/ui/hud/button-back@2x.png'
import { IconButton, ScreenTitle, useStageBackdrop } from '@/shared/ui'
import styles from './GameLayout.module.css'

interface GameLayoutProps {
  title?: string
  /** Фоновая иллюстрация экрана на весь кадр. */
  background?: string
  onBack?: () => void
  children: ReactNode
}

/** Общий каркас игровых экранов: фон, шапка игрока, заголовок, «назад». */
export function GameLayout({ title, background, onBack, children }: GameLayoutProps) {
  const player = usePlayer()
  useStageBackdrop(background)

  return (
    <main className={styles.layout}>
      {background ? <img className={styles.background} src={background} alt="" /> : null}
      {player.data ? <PlayerHud player={player.data} /> : null}
      {onBack ? (
        <IconButton image={backImage} label="Назад" x={28} y={165} onClick={onBack} />
      ) : null}
      {title ? <ScreenTitle>{title}</ScreenTitle> : null}
      {children}
    </main>
  )
}
