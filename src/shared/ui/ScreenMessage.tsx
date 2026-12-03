import type { ReactNode } from 'react'
import styles from './ScreenMessage.module.css'

interface ScreenMessageProps {
  title: string
  children?: ReactNode
  /** role="alert" для ошибок, role="status" для загрузки. */
  tone?: 'status' | 'alert'
}

/** Полноэкранное сообщение: загрузка, ошибка, пустое состояние. */
export function ScreenMessage({ title, children, tone = 'status' }: ScreenMessageProps) {
  return (
    <div className={styles.root} role={tone}>
      <p className={styles.title}>{title}</p>
      {children}
    </div>
  )
}
