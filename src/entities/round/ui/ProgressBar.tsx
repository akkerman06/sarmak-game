import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  value: number
  max: number
  label: string
  /** Левый верхний угол слоя шкалы в кадре. По умолчанию место из «Совпадающих пар». */
  x?: number
  y?: number
}

/** Шкала прогресса раунда: слой «Шкала загрузки» 1200×35 из макета. */
export function ProgressBar({ value, max, label, x = 120, y = 261 }: ProgressBarProps) {
  const percent = max === 0 ? 0 : (value / max) * 100

  return (
    <div
      className={styles.bar}
      style={{ left: x, top: y - 4 }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className={styles.fill} style={{ width: `calc(1168px * ${percent / 100})` }} />
    </div>
  )
}
