import { useEffect, useRef, useState } from 'react'
import listenActiveImage from '@/shared/assets/games/sarmak-awakening/button-listen-active@2x.png'
import listenImage from '@/shared/assets/games/sarmak-awakening/button-listen@2x.png'
import speakImage from '@/shared/assets/games/sarmak-awakening/button-speak@2x.png'
import checkImage from '@/shared/assets/games/sarmak-awakening/check@2x.png'
import { prefersReducedMotion } from '@/shared/lib'
import styles from './ActionButton.module.css'

interface ActionButtonProps {
  action: 'listen' | 'speak'
  /** Слово или предложение, к которому относится кнопка. */
  subject: string
  done: boolean
  x: number
  y: number
  onDone: () => void
}

/** Сколько длится «звучание» и «запись», пока нет настоящих аудио и микрофона. */
const DURATION_MS = { listen: 1300, speak: 1700 } as const

const LABEL = { listen: 'Послушать', speak: 'Произнести' } as const
const DONE_LABEL = { listen: 'Прослушано', speak: 'Произнесено' } as const

/**
 * Круглая кнопка «послушать» или «произнести». Озвучки и распознавания речи
 * в демо нет: кнопка показывает звуковые волны или запись с уровнем громкости
 * и после паузы засчитывает действие. С backend сюда придут аудио и оценка.
 */
export function ActionButton({ action, subject, done, x, y, onDone }: ActionButtonProps) {
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const run = () => {
    if (busy) return
    if (prefersReducedMotion()) {
      onDone()
      return
    }
    setBusy(true)
    timer.current = setTimeout(() => {
      setBusy(false)
      onDone()
    }, DURATION_MS[action])
  }

  const image = action === 'speak' ? speakImage : busy ? listenActiveImage : listenImage

  return (
    <div className={styles.slot} style={{ left: x, top: y }} data-action={action}>
      <button
        type="button"
        className={styles.button}
        data-busy={busy || undefined}
        aria-busy={busy}
        aria-label={`${LABEL[action]}: ${subject}`}
        onClick={run}
      >
        <img src={image} alt="" draggable={false} />
        {busy ? (
          <span className={styles.activity} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        ) : null}
      </button>
      {done ? <img className={styles.check} src={checkImage} alt={DONE_LABEL[action]} /> : null}
    </div>
  )
}
