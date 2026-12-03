import type { Player } from '@/shared/api'
import styles from './PlayerHud.module.css'

interface PlayerHudProps {
  player: Player
}

/** Шапка с профилем и ресурсами игрока: уровень, опыт, кристаллы, жизни, серия. */
export function PlayerHud({ player }: PlayerHudProps) {
  const xpPercent = Math.min(100, (player.xp / player.xpToNextLevel) * 100)

  return (
    <header className={styles.hud}>
      <div className={styles.profile}>
        <div className={styles.avatar} aria-hidden="true">
          {player.avatarUrl ? <img src={player.avatarUrl} alt="" /> : player.name.charAt(0)}
          <span className={styles.level}>{player.level}</span>
        </div>
        <div>
          <p className={styles.name}>{player.name}</p>
          <div
            className={styles.xpBar}
            role="progressbar"
            aria-label={`Опыт, уровень ${player.level}`}
            aria-valuemin={0}
            aria-valuemax={player.xpToNextLevel}
            aria-valuenow={player.xp}
          >
            <div className={styles.xpFill} style={{ width: `${xpPercent}%` }} />
            <span className={styles.xpValue}>{player.xp}</span>
          </div>
        </div>
      </div>

      <ul className={styles.resources}>
        <li className={styles.resource} aria-label={`Кристаллы: ${player.gems}`}>
          <span className={styles.gem} aria-hidden="true" />
          {player.gems}
        </li>
        <li
          className={styles.resource}
          aria-label={`Жизни: ${player.hearts} из ${player.heartsMax}`}
        >
          <span className={styles.heart} aria-hidden="true" />
          {player.hearts}/{player.heartsMax}
        </li>
        <li className={styles.resource} aria-label={`Серия дней: ${player.streakDays}`}>
          <span className={styles.flame} aria-hidden="true" />
          {player.streakDays}
        </li>
      </ul>
    </header>
  )
}
