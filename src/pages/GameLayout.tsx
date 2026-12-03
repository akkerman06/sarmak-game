import type { ReactNode } from 'react'
import { PlayerHud, usePlayer } from '@/entities/player'
import styles from './GameLayout.module.css'

interface GameLayoutProps {
  title?: string
  onBack?: () => void
  children: ReactNode
}

/** Общий каркас игровых экранов: шапка игрока, заголовок, кнопка «Назад». */
export function GameLayout({ title, onBack, children }: GameLayoutProps) {
  const player = usePlayer()

  return (
    <main className={styles.layout}>
      {player.data ? <PlayerHud player={player.data} /> : null}
      {onBack ? (
        <button type="button" className={styles.back} aria-label="Назад" onClick={onBack}>
          ‹
        </button>
      ) : null}
      {title ? <h1 className={styles.title}>{title}</h1> : null}
      {children}
    </main>
  )
}
