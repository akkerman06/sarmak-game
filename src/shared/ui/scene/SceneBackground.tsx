import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Picture } from '../Picture'
import type { ResponsiveImage } from '../pictureSources'
import { LivingCanvas } from './LivingCanvas'
import type { LivingEffects } from './livingEffects'
import styles from './SceneBackground.module.css'

interface SceneBackgroundProps {
  image: ResponsiveImage
  /** Что на иллюстрации движется: ветер, вода, облака, лучи. */
  effects?: LivingEffects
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
export function SceneBackground({ image, effects, depth = 8, children }: SceneBackgroundProps) {
  const still = depth === 0
  const imageRef = useRef<HTMLImageElement>(null)

  return (
    <div
      className={styles.scene}
      data-still={still || undefined}
      style={{ '--depth': depth } as CSSProperties}
      aria-hidden="true"
    >
      {/* Первый экран виден сразу, поэтому фон грузится с высоким приоритетом. */}
      <Picture
        className={styles.image}
        image={image}
        imgRef={imageRef}
        fetchPriority="high"
        decoding="async"
      />
      {effects ? (
        <LivingCanvas className={styles.living} imageRef={imageRef} effects={effects} />
      ) : null}
      {children}
    </div>
  )
}
