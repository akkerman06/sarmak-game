import { stagePoint, useAmbient } from '@/shared/ui'
import styles from './FavoriteButton.module.css'
import { StarIcon } from './icons'

interface FavoriteButtonProps {
  word: string
  isFavorite: boolean
  /** На светлой бумаге контур звезды темнее, чем на тёмной панели. */
  tone?: 'dark' | 'paper'
  className?: string
  onToggle: () => void
}

/** Звезда избранного. При добавлении слова из неё вылетают золотые искры. */
export function FavoriteButton({
  word,
  isFavorite,
  tone = 'dark',
  className,
  onToggle,
}: FavoriteButtonProps) {
  const ambient = useAmbient()

  return (
    <button
      type="button"
      className={[styles.button, className].filter(Boolean).join(' ')}
      data-tone={tone}
      aria-pressed={isFavorite}
      aria-label={`${word}: в избранном`}
      onClick={(event) => {
        if (!isFavorite) {
          const point = stagePoint(event.currentTarget)
          if (point) ambient.burst(point.x, point.y, { count: 20, power: 190 })
        }
        onToggle()
      }}
    >
      {/* Ключ перезапускает анимацию при каждом переключении. */}
      <StarIcon key={String(isFavorite)} filled={isFavorite} className={styles.star} />
    </button>
  )
}
