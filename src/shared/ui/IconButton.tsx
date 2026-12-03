import type { ButtonHTMLAttributes } from 'react'
import styles from './IconButton.module.css'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Растр кнопки @2x из макета: круг 60 px и тень вокруг, всего 68,5 px. */
  image: string
  label: string
  x: number
  y: number
}

/** Круглая кнопка HUD 60×60: «назад», пауза, звук. */
export function IconButton({ image, label, x, y, className, style, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={[styles.button, className].filter(Boolean).join(' ')}
      style={{ ...style, left: x, top: y }}
      aria-label={label}
    >
      <img src={image} alt="" />
    </button>
  )
}
