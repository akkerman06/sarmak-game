import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { DESKTOP_STAGE } from '@/shared/config/design'
import { prefersReducedMotion } from '@/shared/lib'
import { AmbientContext, type AmbientApi } from './ambientContext'
import styles from './AmbientCanvas.module.css'
import { ParticleField, type ParticleLayer } from './particleField'

interface AmbientProviderProps {
  layers: readonly ParticleLayer[]
  children: ReactNode
}

/** Размер спрайта свечения. Частицы рисуются его масштабированием. */
const SPRITE_SIZE = 64

function createGlowSprite(color: string): HTMLCanvasElement {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = SPRITE_SIZE
  const context = sprite.getContext('2d')
  if (context) {
    const half = SPRITE_SIZE / 2
    const gradient = context.createRadialGradient(half, half, 0, half, half, half)
    gradient.addColorStop(0, `rgba(${color}, 1)`)
    gradient.addColorStop(0.25, `rgba(${color}, 0.55)`)
    gradient.addColorStop(1, `rgba(${color}, 0)`)
    context.fillStyle = gradient
    context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
  }
  return sprite
}

/**
 * Живой слой частиц поверх фона экрана и доступ к вспышкам для дочерних
 * компонентов. Рисует на одном canvas в координатах кадра. Останавливается,
 * когда вкладка скрыта, и не запускается, если в системе отключены анимации.
 */
export function AmbientProvider({ layers, children }: AmbientProviderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frontCanvasRef = useRef<HTMLCanvasElement>(null)
  const fieldRef = useRef<ParticleField | null>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const frontContext = frontCanvasRef.current?.getContext('2d')
    if (!canvas || !context || !frontContext) return

    const field = new ParticleField(layers)
    fieldRef.current = field
    const sprites = new Map<string, HTMLCanvasElement>()
    const spriteFor = (color: string) => {
      let sprite = sprites.get(color)
      if (!sprite) {
        sprite = createGlowSprite(color)
        sprites.set(color, sprite)
      }
      return sprite
    }

    let frame = 0
    let last = performance.now()

    const render = (now: number) => {
      // Длинная пауза (вкладка была скрыта) не должна давать рывок.
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      field.update(dt)

      context.clearRect(0, 0, canvas.width, canvas.height)
      frontContext.clearRect(0, 0, canvas.width, canvas.height)
      context.globalCompositeOperation = 'lighter'
      frontContext.globalCompositeOperation = 'lighter'
      for (const particle of field.particles) {
        if (particle.alpha <= 0.01) continue
        const diameter = particle.size * 2
        // Искры вспышек летят поверх интерфейса, остальное живёт за ним.
        const target = Number.isFinite(particle.life) ? frontContext : context
        target.globalAlpha = particle.alpha
        target.drawImage(
          spriteFor(particle.color),
          particle.x - particle.size,
          particle.y - particle.size,
          diameter,
          diameter,
        )
      }
      frame = requestAnimationFrame(render)
    }

    const start = () => {
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(render)
    }
    const onVisibilityChange = () => {
      if (document.hidden) cancelAnimationFrame(frame)
      else start()
    }

    start()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      fieldRef.current = null
    }
  }, [layers])

  const api = useMemo<AmbientApi>(
    () => ({ burst: (x, y, options) => fieldRef.current?.burst(x, y, options) }),
    [],
  )

  return (
    <AmbientContext.Provider value={api}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        width={DESKTOP_STAGE.width}
        height={DESKTOP_STAGE.height}
        aria-hidden="true"
      />
      {children}
      <canvas
        ref={frontCanvasRef}
        className={styles.front}
        width={DESKTOP_STAGE.width}
        height={DESKTOP_STAGE.height}
        aria-hidden="true"
      />
    </AmbientContext.Provider>
  )
}
