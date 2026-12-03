/**
 * Поле частиц для живого фона: светлячки, звёзды, пылинки в луче, искры.
 * Чистая логика без React и DOM, чтобы поведение частиц можно было тестировать
 * и переиспользовать. Координаты заданы в пикселях кадра 1440×1024.
 */
import type { Rng } from '@/shared/lib'

/** Фоновые частицы живут всегда, вспышки (искры, пламя, дым) гаснут сами. */
export type ParticleKind = 'firefly' | 'star' | 'mote' | 'spark' | 'flame' | 'smoke'

export interface ParticleLayer {
  kind: ParticleKind
  count: number
  /** Область, в которой живут частицы слоя. */
  area: { x: number; y: number; width: number; height: number }
  /** Цвет в виде «r, g, b». */
  color: string
  /** Радиус свечения, от и до. */
  size: [number, number]
  /** Скорость в пикселях в секунду, от и до. */
  speed?: [number, number]
  /** Общее направление движения слоя, пикселей в секунду по осям. */
  drift?: [number, number]
}

export interface Particle {
  kind: ParticleKind
  color: string
  x: number
  y: number
  vx: number
  vy: number
  size: number
  /** Текущая прозрачность 0..1, пересчитывается каждый кадр. */
  alpha: number
  /** Фаза мерцания и блуждания. */
  phase: number
  /** Скорость мерцания, радиан в секунду. */
  pulse: number
  /** Сколько секунд частице осталось жить. Бесконечность у фоновых частиц. */
  life: number
  maxLife: number
  area: ParticleLayer['area']
}

export interface BurstOptions {
  count?: number
  color?: string
  /** Начальная скорость разлёта, пикселей в секунду. */
  power?: number
  /** Искры падают, пламя и дым поднимаются. По умолчанию искры. */
  kind?: 'spark' | 'flame' | 'smoke'
  /** Направление выброса в радианах (0 вправо, −π/2 вверх). Без него разлёт во все стороны. */
  direction?: number
  /** Ширина конуса выброса в радианах, когда задано направление. */
  spread?: number
}

const between = (rng: Rng, [min, max]: [number, number]) => min + rng() * (max - min)

export class ParticleField {
  readonly particles: Particle[] = []
  private readonly rng: Rng

  constructor(layers: readonly ParticleLayer[], rng: Rng = Math.random) {
    this.rng = rng
    for (const layer of layers) {
      for (let i = 0; i < layer.count; i += 1) this.particles.push(this.spawn(layer))
    }
  }

  private spawn(layer: ParticleLayer): Particle {
    const { rng } = this
    const speed = between(rng, layer.speed ?? [0, 0])
    const angle = rng() * Math.PI * 2
    return {
      kind: layer.kind,
      color: layer.color,
      x: layer.area.x + rng() * layer.area.width,
      y: layer.area.y + rng() * layer.area.height,
      vx: Math.cos(angle) * speed + (layer.drift?.[0] ?? 0),
      vy: Math.sin(angle) * speed + (layer.drift?.[1] ?? 0),
      size: between(rng, layer.size),
      alpha: 0,
      phase: rng() * Math.PI * 2,
      pulse: 0.6 + rng() * 1.6,
      life: Infinity,
      maxLife: Infinity,
      area: layer.area,
    }
  }

  /** Вспышка искр из точки: совпавшая пара, награда, завершение игры. */
  burst(x: number, y: number, options: BurstOptions = {}): void {
    const {
      count = 18,
      color = '255, 214, 110',
      power = 220,
      kind = 'spark',
      direction,
      spread = 0.7,
    } = options
    const { rng } = this
    for (let i = 0; i < count; i += 1) {
      const angle =
        direction === undefined ? rng() * Math.PI * 2 : direction + (rng() - 0.5) * spread
      const speed = power * (0.35 + rng() * 0.65)
      const life = 0.7 + rng() * 0.7
      this.particles.push({
        kind,
        color,
        x,
        y,
        vx: Math.cos(angle) * speed,
        // Ненаправленные искры слегка подбрасывает вверх, как от удара.
        vy: Math.sin(angle) * speed - (direction === undefined ? power * 0.25 : 0),
        size: kind === 'spark' ? 5 + rng() * 9 : 12 + rng() * 16,
        alpha: 1,
        phase: 0,
        pulse: 0,
        life,
        maxLife: life,
        area: { x: 0, y: 0, width: 0, height: 0 },
      })
    }
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i]!
      p.phase += p.pulse * dt

      if (p.kind === 'spark') {
        p.life -= dt
        if (p.life <= 0) {
          this.particles.splice(i, 1)
          continue
        }
        // Искры тормозятся и падают под собственным весом.
        p.vx *= 1 - 1.6 * dt
        p.vy = p.vy * (1 - 1.6 * dt) + 320 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.alpha = Math.min(1, (p.life / p.maxLife) * 1.6)
        continue
      }

      if (p.kind === 'flame' || p.kind === 'smoke') {
        p.life -= dt
        if (p.life <= 0) {
          this.particles.splice(i, 1)
          continue
        }
        // Горячий воздух тянет вверх: пламя сжимается, дым расползается.
        const smoke = p.kind === 'smoke'
        p.vx *= 1 - 2.2 * dt
        p.vy = p.vy * (1 - 2.2 * dt) - (smoke ? 70 : 190) * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.size *= smoke ? 1 + 0.7 * dt : 1 - 0.9 * dt
        p.alpha = Math.min(1, (p.life / p.maxLife) * 1.8) * (smoke ? 0.3 : 1)
        continue
      }

      if (p.kind === 'star') {
        p.alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase))
        continue
      }

      if (p.kind === 'firefly') {
        // Светлячок блуждает: направление плавно меняется по синусу.
        p.x += (p.vx + Math.cos(p.phase * 0.7) * 14) * dt
        p.y += (p.vy + Math.sin(p.phase * 0.9) * 10) * dt
        p.alpha = Math.max(0, Math.sin(p.phase * 0.8)) ** 1.5
      } else {
        // Пылинка медленно плывёт и слегка покачивается.
        p.x += (p.vx + Math.sin(p.phase) * 6) * dt
        p.y += p.vy * dt
        p.alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(p.phase * 0.6))
      }

      // Вышедшая за область частица появляется с противоположной стороны.
      const { x, y, width, height } = p.area
      if (p.x < x) p.x += width
      else if (p.x > x + width) p.x -= width
      if (p.y < y) p.y += height
      else if (p.y > y + height) p.y -= height
    }
  }
}
