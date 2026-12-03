import { useEffect, useRef, type CSSProperties } from 'react'
import { prefersReducedMotion } from '@/shared/lib'
import { stagePoint, useAmbient } from '@/shared/ui'
import styles from './Dragon.module.css'
import { DRAGONS, type DragonKind, type DragonPose } from './dragons'

interface DragonProps {
  kind: DragonKind
  awake: boolean
  /** Ось саьрмака и линия, на которой он сидит, в координатах родителя. */
  x: number
  y: number
  scale?: number
  /** Масштаб проснувшегося саьрмака. В углу экрана он меньше, чтобы не закрывать интерфейс. */
  awakeScale?: number
  /** Смещение проснувшегося саьрмака от точки, где он спал. */
  awakeShift?: readonly [number, number]
  /** Куда саьрмак выдыхает пламя: от края экрана к середине или вверх. */
  breath?: 'left' | 'right' | 'up'
  /** Растёт на единицу, когда игрок сделал что-то хорошее: саьрмак подпрыгивает. */
  cheers?: number
  /** Растёт на единицу при ошибке игрока: саьрмак мотает головой и фыркает дымом. */
  refusals?: number
  /** Имя для экранных читалок, например «Саьрмак марта». */
  name: string
}

const FLAME_COLORS = ['255, 214, 110', '255, 150, 50', '255, 96, 36'] as const
const BREATH_DIRECTION = {
  left: (-Math.PI * 5) / 6,
  right: -Math.PI / 6,
  up: -Math.PI / 2,
} as const

const box = (pose: DragonPose): CSSProperties => ({
  left: pose.dx - pose.width / 2,
  top: pose.sink - pose.height,
  width: pose.width,
  height: pose.height,
})

/**
 * Живой саьрмак. Спит и дышит, пока игрок не выполнит задание, потом
 * просыпается: вздрагивает, вспыхивает, вырастает и выдыхает пламя.
 * Проснувшись, покачивается, моргает, тянется за указателем и отвечает
 * на поглаживание, удачи и ошибки игрока.
 */
export function Dragon({
  kind,
  awake,
  x,
  y,
  scale = 1,
  awakeScale = scale,
  awakeShift = [0, 0],
  breath = 'up',
  cheers = 0,
  refusals = 0,
  name,
}: DragonProps) {
  const spec = DRAGONS[kind]
  const ambient = useAmbient()
  const reactRef = useRef<HTMLDivElement>(null)
  const mouthRef = useRef<HTMLSpanElement>(null)
  const nappingRef = useRef<HTMLDivElement>(null)

  /** Разовое движение поверх постоянных: прыжок, отказ, шевеление во сне. */
  const react = (keyframes: Keyframe[], duration: number) => {
    if (prefersReducedMotion()) return
    reactRef.current?.animate?.(keyframes, { duration, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' })
  }

  const breathe = (kindOfBreath: 'flame' | 'smoke', bursts: number, power: number) => {
    const timers: ReturnType<typeof setTimeout>[] = []
    for (let step = 0; step < bursts; step += 1) {
      timers.push(
        setTimeout(() => {
          const origin = mouthRef.current && stagePoint(mouthRef.current)
          if (!origin) return
          ambient.burst(origin.x, origin.y, {
            kind: kindOfBreath,
            count: kindOfBreath === 'flame' ? 10 : 5,
            color:
              kindOfBreath === 'flame' ? FLAME_COLORS[step % FLAME_COLORS.length] : '210, 214, 224',
            power,
            direction: BREATH_DIRECTION[breath] + Math.sin(step * 1.7) * 0.18,
            spread: 0.45,
          })
        }, step * 70),
      )
    }
    return timers
  }

  const hop = () =>
    react(
      [
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: 'translateY(-38px) scale(0.94, 1.08)', offset: 0.35 },
        { transform: 'translateY(0) scale(1.08, 0.9)', offset: 0.7 },
        { transform: 'translateY(-8px) scale(0.98, 1.03)', offset: 0.85 },
        { transform: 'none' },
      ],
      680,
    )

  const stir = () =>
    react(
      [
        { transform: 'rotate(0)' },
        { transform: 'rotate(-3deg) translateX(-4px)', offset: 0.25 },
        { transform: 'rotate(2.5deg) translateX(4px)', offset: 0.55 },
        { transform: 'rotate(-1deg)', offset: 0.8 },
        { transform: 'none' },
      ],
      560,
    )

  // Пробуждение: вспышка искр в момент превращения и столб пламени после.
  const wasAwake = useRef(awake)
  const awokeAt = useRef(-Infinity)
  useEffect(() => {
    if (!awake || wasAwake.current) {
      wasAwake.current = awake
      return
    }
    wasAwake.current = true
    awokeAt.current = performance.now()
    const timers = [
      setTimeout(() => {
        const origin = nappingRef.current && stagePoint(nappingRef.current)
        if (origin) ambient.burst(origin.x, origin.y, { count: 34, power: 330 })
      }, 420),
      setTimeout(() => timers.push(...breathe('flame', 9, 460)), 1150),
    ]
    return () => timers.forEach(clearTimeout)
    // Эффект следит только за переходом «спит → проснулся».
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake])

  const seenCheers = useRef(cheers)
  useEffect(() => {
    if (cheers === seenCheers.current) return
    seenCheers.current = cheers
    // Только что проснувшийся саьрмак и так в движении, второй прыжок лишний.
    if (performance.now() - awokeAt.current < 1600) return
    if (awake) hop()
    else stir()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cheers])

  const seenRefusals = useRef(refusals)
  useEffect(() => {
    if (refusals === seenRefusals.current) return
    seenRefusals.current = refusals
    react(
      [
        { transform: 'rotate(0)' },
        { transform: 'rotate(-5deg)', offset: 0.2 },
        { transform: 'rotate(5deg)', offset: 0.45 },
        { transform: 'rotate(-3deg)', offset: 0.7 },
        { transform: 'none' },
      ],
      520,
    )
    if (!awake) return
    const timers = breathe('smoke', 3, 120)
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refusals])

  const pet = () => {
    if (!awake) {
      stir()
      return
    }
    hop()
    breathe('flame', 4, 380)
  }

  // Проснувшийся саьрмак может быть меньше спящего: масштаб считается от точки посадки.
  const zoom = awakeScale / scale
  const pose = awake ? spec.awake : spec.asleep
  const poseZoom = awake ? zoom : 1
  const touch: CSSProperties = {
    left: (pose.dx - pose.width * 0.3) * poseZoom,
    top: (pose.sink - pose.height * 0.88) * poseZoom,
    width: pose.width * 0.6 * poseZoom,
    // Низ зоны нажатия не опускается на кнопки карточки под саьрмаком.
    height: (Math.min(pose.sink, 96) - (pose.sink - pose.height * 0.88)) * poseZoom,
    transform: awake
      ? `translate(${awakeShift[0] / scale}px, ${awakeShift[1] / scale}px)`
      : undefined,
  }

  return (
    <div
      className={styles.dragon}
      data-kind={kind}
      data-awake={awake}
      style={
        {
          left: x,
          top: y,
          '--scale': scale,
          '--shift-x': `${awakeShift[0] / scale}px`,
          '--shift-y': `${awakeShift[1] / scale}px`,
          '--zoom': zoom,
          '--blink': `${spec.awake.blinkSeconds}s`,
        } as CSSProperties
      }
    >
      <div className={styles.scaled}>
        <div ref={reactRef} className={styles.react}>
          <div ref={nappingRef} className={styles.pose} data-pose="asleep" style={box(spec.asleep)}>
            <div className={styles.body}>
              <img className={styles.sprite} src={spec.asleep.src} alt="" draggable={false} />
              <img className={styles.glow} src={spec.asleep.src} alt="" draggable={false} />
            </div>
            <span className={styles.snore} aria-hidden="true">
              <i>z</i>
              <i>z</i>
              <i>Z</i>
            </span>
          </div>

          <span className={styles.flash} />

          <div
            className={styles.pose}
            data-pose="awake"
            style={{
              ...box(spec.awake),
              transformOrigin: `${spec.awake.width / 2 - spec.awake.dx}px ${spec.awake.height - spec.awake.sink}px`,
            }}
          >
            <div className={styles.lean}>
              <div className={styles.body}>
                <img className={styles.sprite} src={spec.awake.src} alt="" draggable={false} />
                <img className={styles.glow} src={spec.awake.src} alt="" draggable={false} />
                {spec.awake.eyes.map(([eyeX, eyeY]) => (
                  <span
                    key={eyeX}
                    className={styles.lid}
                    style={{
                      left: eyeX - spec.awake.eye[0],
                      top: eyeY - spec.awake.eye[1],
                      width: spec.awake.eye[0] * 2,
                      height: spec.awake.eye[1] * 2,
                      backgroundColor: spec.awake.lid,
                    }}
                  />
                ))}
                <span
                  ref={mouthRef}
                  className={styles.mouth}
                  style={{ left: spec.awake.mouth[0], top: spec.awake.mouth[1] }}
                />
              </div>
            </div>
          </div>
        </div>
        <button
          type="button"
          className={styles.touch}
          style={touch}
          aria-label={awake ? `${name} проснулся. Погладить` : `${name} спит`}
          onClick={pet}
        />
      </div>
    </div>
  )
}
