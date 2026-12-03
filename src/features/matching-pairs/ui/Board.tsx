import type { CSSProperties } from 'react'
import { isMismatchShown, selectCardView, type GameState } from '../model/engine'
import styles from './Board.module.css'
import { CardTile } from './CardTile'

interface BoardProps {
  state: GameState
  columns: number
  onFlip: (cardId: string) => void
}

export function Board({ state, columns, onFlip }: BoardProps) {
  const locked = state.phase !== 'playing' || isMismatchShown(state)

  return (
    <div
      className={styles.board}
      style={{ '--columns': columns } as CSSProperties}
      role="group"
      aria-label="Игровое поле"
    >
      {state.cards.map((card, index) => (
        <CardTile
          key={card.id}
          card={card}
          view={selectCardView(state, card)}
          position={index + 1}
          disabled={locked}
          onFlip={onFlip}
        />
      ))}
    </div>
  )
}
