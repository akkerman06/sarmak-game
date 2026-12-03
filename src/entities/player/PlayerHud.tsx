import type { Player } from '@/shared/api'
import avatarDemo from '@/shared/assets/ui/hud/avatar-demo@2x.png'
import menuIcons from '@/shared/assets/ui/hud/menu-icons@2x.png'
import fireIcon from '@/shared/assets/ui/icon/fire@2x.png'
import gemIcon from '@/shared/assets/ui/icon/gem@2x.png'
import heartIcon from '@/shared/assets/ui/icon/heart@2x.png'
import { AnimatedNumber, HudPill } from '@/shared/ui'
import styles from './PlayerHud.module.css'

interface PlayerHudProps {
  player: Player
}

/**
 * Шапка игрока (секция «Десктоп · HUD» в UI Kit).
 * Координаты элементов в кадре 1440×1024: аватар 24,9 · XP 142,66 ·
 * кристаллы 689,11 · сердца 857,9 · огонь 1028,11 · иконки 1236,17.
 */
export function PlayerHud({ player }: PlayerHudProps) {
  const xpPercent = Math.min(100, (player.xp / player.xpToNextLevel) * 100)

  return (
    <header className={styles.hud}>
      {/*
        В растре аватара из макета запечены фото и уровень. Когда появятся
        отдельная рамка и фото игрока, блок заменяется без правок вокруг.
      */}
      <img
        className={styles.avatar}
        src={player.avatarUrl ?? avatarDemo}
        alt={`Уровень ${player.level}`}
      />

      <p className={styles.name}>{player.name}</p>

      <div
        className={styles.xpBar}
        role="progressbar"
        aria-label="Опыт"
        aria-valuemin={0}
        aria-valuemax={player.xpToNextLevel}
        aria-valuenow={player.xp}
      >
        <div className={styles.xpFill} style={{ width: `${xpPercent}%` }} />
        <span className={styles.xpValue}>
          <AnimatedNumber value={player.xp} />
        </span>
      </div>

      <HudPill
        x={689}
        y={11}
        icon={gemIcon}
        iconBox={{ x: 19, y: 11, width: 39, height: 39 }}
        label={`Кристаллы: ${player.gems}`}
        bumpKey={player.gems}
      >
        <AnimatedNumber value={player.gems} />
      </HudPill>
      <HudPill
        x={857}
        y={9}
        width={157}
        icon={heartIcon}
        iconBox={{ x: 20, y: 8, width: 49, height: 49 }}
        label={`Жизни: ${player.hearts} из ${player.heartsMax}`}
        bumpKey={player.hearts}
      >
        {player.hearts}/{player.heartsMax}
      </HudPill>
      <HudPill
        x={1028}
        y={11}
        width={154}
        icon={fireIcon}
        iconBox={{ x: 20, y: 7, width: 46, height: 46 }}
        label={`Серия дней: ${player.streakDays}`}
      >
        {player.streakDays}
      </HudPill>

      {/* Колокольчик, сундук, шестерёнка: разделы ещё не реализованы. */}
      <img className={styles.menu} src={menuIcons} alt="" />
    </header>
  )
}
