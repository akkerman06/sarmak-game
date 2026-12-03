import type { CSSProperties, ReactNode } from 'react'
import styles from './HudPill.module.css'

interface HudPillProps {
  /** Координаты левого верхнего угла в кадре 1440×1024. */
  x: number
  y: number
  /** Ширина слоя пилюли в макете: 152, 157 или 154. */
  width?: number
  icon: string
  /** Смещение и размер значка относительно пилюли, как в макете. */
  iconBox: { x: number; y: number; width: number; height: number }
  label: string
  /** При смене этого значения пилюля коротко подпрыгивает. */
  bumpKey?: string | number
  children: ReactNode
}

/** Пустое поле справа у слоя пилюли в макете, в растр оно не входит. */
const TRANSPARENT_TAIL = 15

/** Резная пилюля HUD со значком и числом (Desktop/HUD/Pill). */
export function HudPill({
  x,
  y,
  width = 152,
  icon,
  iconBox,
  label,
  bumpKey,
  children,
}: HudPillProps) {
  return (
    <div
      className={styles.pill}
      style={{ left: x, top: y, width: width - TRANSPARENT_TAIL }}
      role="group"
      aria-label={label}
    >
      <img
        className={styles.icon}
        src={icon}
        alt=""
        style={
          {
            left: iconBox.x,
            top: iconBox.y,
            width: iconBox.width,
            height: iconBox.height,
          } as CSSProperties
        }
      />
      {/* Смена key перезапускает анимацию подпрыгивания. */}
      <span key={bumpKey} className={styles.value} aria-hidden="true">
        {children}
      </span>
    </div>
  )
}
