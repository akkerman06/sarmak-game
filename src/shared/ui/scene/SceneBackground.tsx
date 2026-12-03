import type { CSSProperties, ReactNode } from 'react'
import { Picture } from '../Picture'
import type { ResponsiveImage } from '../pictureSources'
import styles from './SceneBackground.module.css'

interface SceneBackgroundProps {
  image: ResponsiveImage
  /**
   * Глубина параллакса в пикселях: на сколько фон смещается за указателем.
   * Ноль отключает и параллакс, и медленный дрейф. Это нужно экранам,
   * где поверх фона лежат точно привязанные к нему элементы, например карте.
   */
  depth?: number
  /** Декор сцены в координатах кадра: свечения, лучи, туман. Движется вместе с фоном. */
  children?: ReactNode
}

/**
 * Живой фон экрана: иллюстрация медленно дрейфует, следует за указателем
 * и несёт на себе декор сцены.
 */
export function SceneBackground({ image, depth = 8, children }: SceneBackgroundProps) {
  const still = depth === 0

  return (
    <div
      className={styles.scene}
      data-still={still || undefined}
      style={{ '--depth': depth } as CSSProperties}
      aria-hidden="true"
    >
      {/* Первый экран виден сразу, поэтому фон грузится с высоким приоритетом. */}
      <Picture className={styles.image} image={image} fetchPriority="high" decoding="async" />
      {children}
    </div>
  )
}
