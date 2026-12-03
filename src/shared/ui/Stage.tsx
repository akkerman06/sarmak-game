import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { DESKTOP_STAGE, DESKTOP_STAGE_MAX_SCALE } from '@/shared/config/design'
import { prefersReducedMotion } from '@/shared/lib'
import styles from './Stage.module.css'
import { setStageScale } from './stageScale'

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
  const stageRef = useRef<HTMLDivElement>(null)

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
      setStageScale(scale)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [size.width, size.height])

  // Параллакс: сцена слегка смещается вслед за указателем. Положение отдаётся
  // слоям через переменные --parallax-x и --parallax-y в диапазоне от −1 до 1.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    if (prefersReducedMotion()) return

    let targetX = 0
    let targetY = 0
    let currentX = 0
    let currentY = 0
    let frame = 0

    const step = () => {
      currentX += (targetX - currentX) * 0.06
      currentY += (targetY - currentY) * 0.06
      stage.style.setProperty('--parallax-x', currentX.toFixed(4))
      stage.style.setProperty('--parallax-y', currentY.toFixed(4))
      const settled = Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001
      frame = settled ? 0 : requestAnimationFrame(step)
    }

    const onPointerMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1
      targetY = (event.clientY / window.innerHeight) * 2 - 1
      if (!frame) frame = requestAnimationFrame(step)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={viewportRef} className={styles.viewport}>
      <div
        ref={stageRef}
        className={styles.stage}
        data-stage
        style={{ width: size.width, height: size.height }}
      >
        {children}
      </div>
      {/* На телефоне в портретной ориентации кадр слишком мелкий: просим повернуть. */}
      <div className={styles.rotate} role="status">
        <span className={styles.phone} aria-hidden="true" />
        <p>Поверните устройство горизонтально</p>
      </div>
    </div>
  )
}
