import { useState } from 'react'
import soundImage from '@/shared/assets/screens/dictionary/button-sound@2x.png'
import styles from './SoundButton.module.css'

interface SoundButtonProps {
  /** Что озвучивает кнопка: слово или предложение. */
  subject: string
  className?: string
}

/**
 * Кнопка озвучки. Аудио появится вместе с backend, поэтому сейчас кнопка
 * отвечает волной и короткой подсказкой, что звук ещё не подключён.
 */
export function SoundButton({ subject, className }: SoundButtonProps) {
  const [presses, setPresses] = useState(0)

  return (
    <button
      type="button"
      className={[styles.button, className].filter(Boolean).join(' ')}
      aria-label={`Прослушать: ${subject}`}
      onClick={() => setPresses((count) => count + 1)}
    >
      <img src={soundImage} alt="" draggable={false} />
      {presses > 0 ? (
        <span key={presses} className={styles.feedback}>
          <span className={styles.ring} />
          <span className={styles.ring} />
          <span className={styles.hint} role="status">
            Озвучка скоро
          </span>
        </span>
      ) : null}
    </button>
  )
}
