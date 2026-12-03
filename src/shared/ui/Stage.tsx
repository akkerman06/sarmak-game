import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { DESKTOP_STAGE, DESKTOP_STAGE_MAX_SCALE } from '@/shared/config/design'
import styles from './Stage.module.css'

interface StageProps {
  children: ReactNode
  /** Размер макета, в координатах которого свёрстано содержимое. */
  size?: { width: number; height: number }
}

/**
 * Сцена фиксированного размера, которая целиком вписывается в окно.
 *
 * Экраны игры нарисованы как кадры 1440×1024. Stage вписывает кадр в окно
 * с сохранением пропорций (масштаб не больше 1), поэтому внутри сцены
 * можно верстать в пикселях макета.
 *
 * По UI Kit десктопный кадр действует при окне от 1000×700, ниже нужна
 * мобильная раскладка. Пока её нет, кадр просто уменьшается дальше.
 */
export function Stage({ children, size = DESKTOP_STAGE }: StageProps) {
  const viewportRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const update = () => {
      const scale = Math.min(
        viewport.clientWidth / size.width,
        viewport.clientHeight / size.height,
        DESKTOP_STAGE_MAX_SCALE,
      )
      viewport.style.setProperty('--stage-scale', String(scale))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [size.width, size.height])

  return (
    <div ref={viewportRef} className={styles.viewport}>
      <div className={styles.stage} style={{ width: size.width, height: size.height }}>
        {children}
      </div>
    </div>
  )
}
