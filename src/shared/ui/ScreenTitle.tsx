import styles from './ScreenTitle.module.css'

interface ScreenTitleProps {
  children: string
}

/** Плашка заголовка экрана (Desktop/HUD/Title): центр x=720, верх y=105. */
export function ScreenTitle({ children }: ScreenTitleProps) {
  return <h1 className={styles.title}>{children}</h1>
}
