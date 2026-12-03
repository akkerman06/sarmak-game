import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { DESKTOP_STAGE } from '@/shared/config/design'
import styles from './Stage.module.css'

interface StageProps {
  children: ReactNode
  /** Размер макета, в координатах которого свёрстано содержимое. */
  size?: { width: number; height: number }
}

/**
 * Сцена фиксированного размера, которая целиком вписывается в окно.
 *
 * Экраны игры нарисованы как кадры 1440×1024. Stage масштабирует кадр
 * под любой размер окна с сохранением пропорций, поэтому внутри сцены
 * можно верстать в пикселях макета.
 */
export function Stage({ children, size = DESKTOP_STAGE }: StageProps) {
  const viewportRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const update = () => {
      const scale = Math.min(viewport.clientWidth / size.width, viewport.clientHeight / size.height)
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
