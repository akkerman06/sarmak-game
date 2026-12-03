import { memo } from 'react'
import type { Card, CardView } from '../model/engine'
import styles from './CardTile.module.css'

interface CardTileProps {
  card: Card
  view: CardView
  /** Порядковый номер на поле, нужен для подписи закрытой карточки. */
  position: number
  disabled: boolean
  onFlip: (cardId: string) => void
}

export const CardTile = memo(function CardTile({
  card,
  view,
  position,
  disabled,
  onFlip,
}: CardTileProps) {
  const faceUp = view !== 'hidden'

  return (
    <button
      type="button"
      className={styles.tile}
      data-view={view}
      disabled={disabled || view === 'matched'}
      aria-hidden={view === 'matched' || undefined}
      aria-label={faceUp ? undefined : `Закрытая карточка ${position}`}
      aria-pressed={view === 'revealed'}
      onClick={() => onFlip(card.id)}
    >
      <span className={styles.inner}>
        <span className={styles.back} aria-hidden="true" />
        <span className={styles.face} lang={card.lang} aria-hidden={!faceUp}>
          {card.text}
        </span>
      </span>
    </button>
  )
})
