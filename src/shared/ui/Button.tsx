import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** Крупная кнопка 54 px с кеглем Button/L, как на панели итога. */
  size?: 'default' | 'large'
  /** Показывает состояние ожидания и блокирует повторное нажатие. */
  pending?: boolean
}

export function Button({
  variant = 'primary',
  size = 'default',
  pending = false,
  disabled,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const classes = [styles.button, styles[variant], size === 'large' && styles.large, className]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {children}
    </button>
  )
}
