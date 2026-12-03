import type { CSSProperties } from 'react'
import styles from './decor.module.css'

/** Птица, которая пересекает кадр: высота полёта, период, задержка, размер. */
export function Bird({
  y,
  period,
  delay,
  scale = 1,
}: {
  y: number
  period: number
  delay: number
  scale?: number
}) {
  return (
    <div
      className={styles.bird}
      style={
        {
          top: y,
          '--period': `${period}s`,
          '--delay': `${delay}s`,
          '--scale': scale,
        } as CSSProperties
      }
    />
  )
}

/** Бабочка, которая кружит вокруг точки кадра. */
export function Butterfly({
  x,
  y,
  period,
  delay = 0,
}: {
  x: number
  y: number
  period: number
  delay?: number
}) {
  return (
    <div
      className={styles.butterfly}
      style={{ left: x, top: y, '--period': `${period}s`, '--delay': `${delay}s` } as CSSProperties}
    />
  )
}
