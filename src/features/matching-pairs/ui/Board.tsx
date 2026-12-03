import { isMismatchShown, selectCardView, type GameState } from '../model/engine'
import styles from './Board.module.css'
import { CardTile } from './CardTile'

interface BoardProps {
  state: GameState
  columns: number
  onFlip: (cardId: string) => void
}

/** Шаг сетки и поле слоя ячейки из макета, см. CardTile.module.css. */
const CELL_STEP_X = 205
const CELL_OVERHANG = 51

export function Board({ state, columns, onFlip }: BoardProps) {
  const locked = state.phase !== 'playing' || isMismatchShown(state)

  return (
    <div
      className={styles.board}
      style={{
        gridTemplateColumns: `repeat(${columns}, ${CELL_STEP_X}px)`,
        width: columns * CELL_STEP_X + CELL_OVERHANG,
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
          disabled={locked}
          onFlip={onFlip}
        />
      ))}
    </div>
  )
}
