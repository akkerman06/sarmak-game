import type { CSSProperties } from 'react'
import gemIcon from '@/shared/assets/ui/icon/gem@2x.png'
import heartIcon from '@/shared/assets/ui/icon/heart@2x.png'
import styles from './RewardFlight.module.css'

/**
 * Полёт наград из панели итога в шапку игрока. Точки старта стоят в центрах
 * ячеек наград, точки финиша на полосе опыта и значках пилюль (координаты кадра).
 */
const FLIGHTS = [
  { id: 'xp', from: [656, 617], to: [292, 80], icon: null },
  { id: 'gem', from: [773, 617], to: [727, 41], icon: gemIcon },
  { id: 'heart', from: [890, 617], to: [901, 41], icon: heartIcon },
] as const

export function RewardFlight() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {FLIGHTS.map((flight, index) => (
        <span
          key={flight.id}
          className={styles.path}
          style={
            {
              left: flight.from[0],
              top: flight.from[1],
              '--dx': `${flight.to[0] - flight.from[0]}px`,
              '--dy': `${flight.to[1] - flight.from[1]}px`,
              '--delay': `${index * 110}ms`,
            } as CSSProperties
          }
        >
          <span className={styles.item}>
            {flight.icon ? <img src={flight.icon} alt="" /> : <span className={styles.xp}>XP</span>}
          </span>
        </span>
      ))}
    </div>
  )
}
