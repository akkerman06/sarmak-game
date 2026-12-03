import { useEffect, useRef, useState, type CSSProperties } from 'react'
import heartImage from '@/shared/assets/ui/icon/heart@2x.png'
import { prefersReducedMotion } from '@/shared/lib'
import { stagePoint, useAmbient } from '@/shared/ui'
import { watchPointer } from '../model/pointer'
import styles from './Dragon.module.css'
import {
  DRAGONS,
  type DragonEye,
  type DragonKind,
  type DragonPose,
  type DragonSpec,
} from './dragons'

/** Спит, приоткрыл глаз и следит за игроком, проснулся. */
export type DragonMood = 'asleep' | 'peeking' | 'awake'

interface DragonProps {
  kind: DragonKind
  mood: DragonMood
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
  /** Растёт на единицу, когда игрок сделал что-то хорошее: саьрмак радуется. */
  cheers?: number
  /** Растёт на единицу при ошибке игрока: саьрмак мотает головой и фыркает дымом. */
  refusals?: number
  /** Растёт на единицу, когда этап пройден: саьрмак празднует с пламенем. */
  celebrations?: number
  /** Имя для экранных читалок, например «Саьрмак марта». */
  name: string
}

const FLAME_COLORS = ['255, 214, 110', '255, 150, 50', '255, 96, 36'] as const
const BREATH_DIRECTION = {
  left: (-Math.PI * 5) / 6,
  right: -Math.PI / 6,
  up: -Math.PI / 2,
} as const
/** Дальше этого расстояния (в пикселях экрана) взгляд уже повёрнут до упора. */
const GAZE_REACH = 260
/** Через столько миллисекунд без движения указателя саьрмак начинает глазеть по сторонам. */
const BORED_AFTER_MS = 3500

const box = (pose: DragonPose): CSSProperties => ({
  left: pose.dx - pose.width / 2,
  top: pose.sink - pose.height,
  width: pose.width,
  height: pose.height,
})

/**
 * Глаз из кусков самого растра: белок закрашен, а радужка со зрачком вырезана
 * из спрайта отдельным слоем и сдвигается за взглядом. Рисунок художника не меняется.
 */
function Eye({ eye, spec }: { eye: DragonEye; spec: DragonSpec['awake'] }) {
  const [cx, cy] = eye.center
  const [rx, ry] = eye.radius
  const [ix, iy] = eye.iris
  const [irx, iry] = eye.irisRadius
  return (
    <span
      className={styles.eye}
      style={{ left: cx - rx, top: cy - ry, width: rx * 2, height: ry * 2 }}
    >
      <span className={styles.sclera} style={{ background: spec.sclera }} />
      <span
        className={styles.iris}
        style={{
          left: ix - irx - (cx - rx),
          top: iy - iry - (cy - ry),
          width: irx * 2,
          height: iry * 2,
          backgroundImage: `url(${spec.src})`,
          backgroundSize: `${spec.width}px ${spec.height}px`,
          backgroundPosition: `${-(ix - irx)}px ${-(iy - iry)}px`,
        }}
      />
      <span className={styles.lid} style={{ backgroundColor: spec.lid }} />
    </span>
  )
}

/**
 * Живой саьрмак, почти питомец. Спит и дышит; услышав игрока, приоткрывает глаз
 * и следит за указателем; проснувшись, вырастает и выдыхает пламя. Бодрствуя,
 * водит глазами за указателем, моргает, ёрзает от скуки, радуется удачам игрока,
 * фыркает на ошибки и отвечает сердечками на поглаживание.
 */
export function Dragon({
  kind,
  mood,
  x,
  y,
  scale = 1,
  awakeScale = scale,
  awakeShift = [0, 0],
  breath = 'up',
  cheers = 0,
  refusals = 0,
  celebrations = 0,
  name,
}: DragonProps) {
  const spec = DRAGONS[kind]
  const awake = mood === 'awake'
  const ambient = useAmbient()
  const rootRef = useRef<HTMLDivElement>(null)
  const reactRef = useRef<HTMLDivElement>(null)
  const mouthRef = useRef<HTMLSpanElement>(null)
  const nappingRef = useRef<HTMLDivElement>(null)
  const peekRef = useRef<HTMLSpanElement>(null)
  const [hearts, setHearts] = useState<readonly number[]>([])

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
            direction:
              (kindOfBreath === 'flame' ? BREATH_DIRECTION[breath] : BREATH_DIRECTION.up) +
              Math.sin(step * 1.7) * 0.18,
            spread: 0.45,
          })
        }, step * 70),
      )
    }
    return timers
  }

  const hop = (height = 38) =>
    react(
      [
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: `translateY(${-height}px) scale(0.94, 1.08)`, offset: 0.35 },
        { transform: 'translateY(0) scale(1.08, 0.9)', offset: 0.7 },
        { transform: `translateY(${-height / 5}px) scale(0.98, 1.03)`, offset: 0.85 },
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

  /** Взмах: тело дважды раздаётся в ширину, как при расправленных крыльях. */
  const flap = () =>
    react(
      [
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.09, 0.95) translateY(-6px)', offset: 0.25 },
        { transform: 'scale(0.96, 1.03)', offset: 0.5 },
        { transform: 'scale(1.07, 0.96) translateY(-4px)', offset: 0.75 },
        { transform: 'none' },
      ],
      760,
    )

  // Взгляд: зрачки и наклон головы идут за указателем. Если игрок замер,
  // саьрмак от скуки сам поглядывает по сторонам.
  useEffect(() => {
    const root = rootRef.current
    if (!root || mood === 'asleep' || prefersReducedMotion()) return
    let lastMove = performance.now()
    const look = (lookX: number, lookY: number, near: number) => {
      root.style.setProperty('--look-x', lookX.toFixed(3))
      root.style.setProperty('--look-y', lookY.toFixed(3))
      root.style.setProperty('--near', near.toFixed(3))
    }
    const unwatch = watchPointer((pointerX, pointerY) => {
      const head = (awake ? mouthRef.current : peekRef.current)?.getBoundingClientRect()
      if (!head) return
      const dx = pointerX - (head.left + head.width / 2)
      const dy = pointerY - (head.top + head.height / 2)
      const distance = Math.hypot(dx, dy) || 1
      const turn = Math.min(1, distance / GAZE_REACH)
      lastMove = performance.now()
      look((dx / distance) * turn, (dy / distance) * turn, Math.max(0, 1 - distance / 420))
    })
    const wander = setInterval(() => {
      if (performance.now() - lastMove < BORED_AFTER_MS || document.hidden) return
      const angle = Math.random() * Math.PI * 2
      look(Math.cos(angle) * 0.8, Math.sin(angle) * 0.5, 0)
    }, 2400)
    return () => {
      unwatch()
      clearInterval(wander)
    }
  }, [mood, awake])

  // От безделья проснувшийся саьрмак ёрзает: подпрыгнет, взмахнёт крыльями, фыркнет дымом.
  useEffect(() => {
    if (!awake || prefersReducedMotion()) return
    let timers: ReturnType<typeof setTimeout>[] = []
    const fidget = setInterval(
      () => {
        if (document.hidden) return
        const pick = Math.random()
        if (pick < 0.35) hop(16)
        else if (pick < 0.7) flap()
        else timers = breathe('smoke', 2, 90)
      },
      6500 + Math.random() * 3000,
    )
    return () => {
      clearInterval(fidget)
      timers.forEach(clearTimeout)
    }
    // Привычки зависят только от того, проснулся ли саьрмак.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake])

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
    // Эффект следит только за переходом к пробуждению.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake])

  const seenCheers = useRef(cheers)
  useEffect(() => {
    if (cheers === seenCheers.current) return
    seenCheers.current = cheers
    // Только что проснувшийся саьрмак и так в движении, второй прыжок лишний.
    if (performance.now() - awokeAt.current < 1600) return
    if (!awake) {
      stir()
      return
    }
    hop()
    const origin = mouthRef.current && stagePoint(mouthRef.current)
    if (origin) ambient.burst(origin.x, origin.y - 60, { count: 14, power: 200 })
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

  const seenCelebrations = useRef(celebrations)
  useEffect(() => {
    if (celebrations === seenCelebrations.current || !awake) return
    seenCelebrations.current = celebrations
    hop(54)
    const timers = [
      ...breathe('flame', 12, 520),
      setTimeout(() => hop(40), 720),
      setTimeout(flap, 1450),
    ]
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrations])

  const pet = () => {
    if (!awake) {
      stir()
      return
    }
    hop()
    breathe('flame', 4, 380)
    setHearts((current) => [...current.slice(-5), (current.at(-1) ?? 0) + 1])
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

  // Приоткрытый глаз спящего собран из глаза проснувшегося, уменьшенного под морду.
  const { peek } = spec.asleep
  const peekEye = spec.awake.eyes[1]
  const peekZoom = peek.width / (peekEye.radius[0] * 2)
  const peekHeight = peek.width * 0.6

  const state = { asleep: 'спит', peeking: 'приоткрыл глаз и следит за тобой', awake: 'проснулся' }

  return (
    <div
      ref={rootRef}
      className={styles.dragon}
      data-kind={kind}
      data-mood={mood}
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
          '--travel-x': spec.awake.travel[0],
          '--travel-y': spec.awake.travel[1],
        } as CSSProperties
      }
    >
      <div className={styles.scaled}>
        <div ref={reactRef} className={styles.react}>
          <div ref={nappingRef} className={styles.pose} data-pose="asleep" style={box(spec.asleep)}>
            <div className={styles.body}>
              <img className={styles.sprite} src={spec.asleep.src} alt="" draggable={false} />
              <img className={styles.glow} src={spec.asleep.src} alt="" draggable={false} />
              <span
                ref={peekRef}
                className={styles.peek}
                style={{
                  left: peek.center[0] - peek.width / 2,
                  top: peek.center[1] - peekHeight / 2,
                  width: peek.width,
                  height: peekHeight,
                  rotate: `${peek.tilt}deg`,
                }}
              >
                <span
                  className={styles.peekEye}
                  style={{
                    left: -peekEye.center[0] * peekZoom + peek.width / 2,
                    top: -peekEye.center[1] * peekZoom + peekHeight / 2,
                    width: spec.awake.width,
                    height: spec.awake.height,
                    transform: `scale(${peekZoom})`,
                  }}
                >
                  <Eye eye={peekEye} spec={spec.awake} />
                </span>
              </span>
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
                {spec.awake.eyes.map((eye) => (
                  <Eye key={eye.center[0]} eye={eye} spec={spec.awake} />
                ))}
                <span
                  ref={mouthRef}
                  className={styles.mouth}
                  style={{ left: spec.awake.mouth[0], top: spec.awake.mouth[1] }}
                />
                {hearts.map((id) => (
                  <img
                    key={id}
                    className={styles.heart}
                    src={heartImage}
                    alt=""
                    style={{
                      left: spec.awake.mouth[0] + ((id * 37) % 70) - 35,
                      top: spec.awake.mouth[1] - 90,
                    }}
                    onAnimationEnd={() =>
                      setHearts((current) => current.filter((item) => item !== id))
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        <button
          type="button"
          className={styles.touch}
          style={touch}
          aria-label={awake ? `${name} проснулся. Погладить` : `${name} ${state[mood]}`}
          onClick={pet}
        />
      </div>
    </div>
  )
}
