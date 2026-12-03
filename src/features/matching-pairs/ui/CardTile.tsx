import { memo, type CSSProperties } from 'react'
import cardClosed from '@/shared/assets/games/matching-pairs/card-closed@2x.webp'
import cardOpen from '@/shared/assets/games/matching-pairs/card-open@2x.webp'
import type { Card, CardView } from '../model/engine'
import styles from './CardTile.module.css'

interface CardTileProps {
  card: Card
  view: CardView
  /** Порядковый номер на поле, нужен для подписи закрытой карточки. */
  position: number
  /** Карточка открыта в несовпавшей паре и сейчас перевернётся обратно. */
  mismatched: boolean
  disabled: boolean
  onFlip: (cardId: string) => void
}

/** Длинные слова набираются мельче, чтобы помещаться в грань кристалла. */
function wordSize(text: string): 'l' | 'm' | 's' {
  const longestWord = Math.max(...text.split(/\s+/).map((word) => word.length))
  if (longestWord > 10) return 's'
  if (longestWord > 7) return 'm'
  return 'l'
}

export const CardTile = memo(function CardTile({
  card,
  view,
  position,
  mismatched,
  disabled,
  onFlip,
}: CardTileProps) {
  const faceUp = view !== 'hidden'

  return (
    <div className={styles.cell} style={{ '--index': position - 1 } as CSSProperties}>
      <button
        type="button"
        className={styles.tile}
        data-view={view}
        data-mismatched={mismatched || undefined}
        disabled={disabled || view === 'matched'}
        aria-hidden={view === 'matched' || undefined}
        aria-label={faceUp ? undefined : `Закрытая карточка ${position}`}
        aria-pressed={view === 'revealed'}
        onClick={() => onFlip(card.id)}
      >
        <span className={styles.art}>
          <img className={styles.closed} src={cardClosed} alt="" draggable={false} />
          <span className={styles.open} aria-hidden={!faceUp}>
            <img src={cardOpen} alt="" draggable={false} />
            <span className={styles.word} lang={card.lang} data-size={wordSize(card.text)}>
              {card.text}
            </span>
          </span>
        </span>
      </button>
    </div>
  )
})
