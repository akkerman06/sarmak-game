import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  value: number
  max: number
  label: string
}

/** Шкала найденных пар над полем: слой 1200×35 в точке 120,261. */
export function ProgressBar({ value, max, label }: ProgressBarProps) {
  const percent = max === 0 ? 0 : (value / max) * 100

  return (
    <div
      className={styles.bar}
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
