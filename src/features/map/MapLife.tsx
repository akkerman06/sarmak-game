import type { CSSProperties } from 'react'
import darkDragon from '@/shared/assets/games/sarmak-awakening/dragon-dark-awake@2x.webp'
import greenDragon from '@/shared/assets/games/sarmak-awakening/dragon-green-awake@2x.webp'
import styles from './MapLife.module.css'

/** Облака над картой: высота, ширина, период и задержка дрейфа. */
const CLOUDS = [
  [90, 460, 96, -20],
  [330, 380, 128, -70],
  [560, 520, 110, -45],
  [760, 420, 140, -100],
] as const

/** Туман над землями, куда игрок ещё не дошёл: место, размер, период. */
const FOG = [
  [1040, 560, 520, 360, 17],
  [760, 760, 620, 320, 21],
  [1180, 250, 420, 300, 19],
  [420, 820, 460, 260, 23],
] as const

/**
 * Жизнь над картой: саьрмаки пролетают над хребтами и бросают тень на землю,
 * плывут облака, неразведанные земли затянуты туманом. Всё это лежит над картой
 * и под панелями интерфейса и не мешает нажимать на точки маршрута.
 */
export function MapLife() {
  return (
    <div className={styles.life} aria-hidden="true">
      {FOG.map(([x, y, width, height, period]) => (
        <span
          key={`${x}-${y}`}
          className={styles.fog}
          style={{ left: x, top: y, width, height, '--period': `${period}s` } as CSSProperties}
        />
      ))}

      <span className={`${styles.shadow} ${styles.near}`} />
      <span className={`${styles.flyer} ${styles.near}`}>
        <img src={greenDragon} alt="" draggable={false} />
      </span>
      <span className={`${styles.shadow} ${styles.far}`} />
      <span className={`${styles.flyer} ${styles.far}`}>
        <img src={darkDragon} alt="" draggable={false} />
      </span>

      {CLOUDS.map(([y, width, period, delay]) => (
        <span
          key={y}
          className={styles.cloud}
          style={
            { top: y, width, '--period': `${period}s`, '--delay': `${delay}s` } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
