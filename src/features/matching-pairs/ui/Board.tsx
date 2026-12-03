import { isMismatchShown, selectCardView, type GameState } from '../model/engine'
import styles from './Board.module.css'
import { boardWidth, CELL_STEP_X } from './boardGeometry'
import { CardTile } from './CardTile'

interface BoardProps {
  state: GameState
  columns: number
  onFlip: (cardId: string) => void
}

export function Board({ state, columns, onFlip }: BoardProps) {
  const mismatch = isMismatchShown(state)
  const locked = state.phase !== 'playing' || mismatch

  return (
    <div
      className={styles.board}
      style={{
        gridTemplateColumns: `repeat(${columns}, ${CELL_STEP_X}px)`,
        width: boardWidth(columns),
      }}
      role="group"
      aria-label="Игровое поле"
    >
      {state.cards.map((card, index) => (
        <CardTile
          key={card.id}
          card={card}
          view={selectCardView(state, card)}
          position={index + 1}
          mismatched={mismatch && state.revealedIds.includes(card.id)}
          disabled={locked}
          onFlip={onFlip}
        />
      ))}
    </div>
  )
}
