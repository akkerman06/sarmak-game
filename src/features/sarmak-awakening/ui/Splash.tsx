import type { CSSProperties } from 'react'
import butterflyImage from '@/shared/assets/games/sarmak-awakening/butterfly@2x.webp'
import loaderImage from '@/shared/assets/games/sarmak-awakening/loader@2x.webp'
import trailImage from '@/shared/assets/games/sarmak-awakening/trail@2x.webp'
import styles from './Splash.module.css'

/** Сколько заставка остаётся на экране, даже если раунд загрузился быстрее. */
export const SPLASH_MS = 2600

/**
 * Заставка игры (шаг 1 макета): шкала загрузки, вдоль которой летит бабочка
 * и оставляет за собой искристый след.
 */
export function Splash() {
  return (
    <div
      className={styles.splash}
      role="status"
      aria-label="Игра загружается"
      style={{ '--duration': `${SPLASH_MS}ms` } as CSSProperties}
    >
      <img className={styles.loader} src={loaderImage} alt="" draggable={false} />
      <div className={styles.track}>
        <div className={styles.fill} />
      </div>
      <div className={styles.flight}>
        <img className={styles.trail} src={trailImage} alt="" draggable={false} />
        <div className={styles.bob}>
          <img className={styles.butterfly} src={butterflyImage} alt="" draggable={false} />
        </div>
      </div>
      <p className={styles.caption}>Саьрмаки спят и ждут тебя…</p>
    </div>
  )
}
