import { DESKTOP_STAGE } from '@/shared/config/design'
import { MAX_ZONES } from './livingShader'

/** Как зона отбирает точки по цвету картинки. */
export type ZoneKey = 'all' | 'bright' | 'blue' | 'light' | 'sky'

export interface LivingZone {
  /** Область в пикселях кадра: x, y, ширина, высота. */
  rect: readonly [number, number, number, number]
  /** flow: течение воды или облаков. ripple: рябь отражений. */
  kind: 'flow' | 'ripple'
  key: ZoneKey
  /** Порог яркости для отбора по цвету, 0..1. */
  threshold?: number
  /** Сдвиг картинки за один цикл течения, в пикселях кадра. */
  direction?: readonly [number, number]
  /** Длительность цикла течения в секундах. */
  period?: number
  /** Ширина мягкого края зоны в пикселях. */
  feather?: number
  /** Сила бликов у течения (0..1) или размах ряби в пикселях. */
  amount?: number
}

/** Что оживает на иллюстрации экрана. */
export interface LivingEffects {
  wind?: {
    /** Размах качания в пикселях кадра. */
    strength: number
    /** Насколько зелёной должна быть точка, чтобы качаться. Выше значит строже. */
    threshold?: number
    /** Ветер набирает силу от этой высоты кадра до нижней: дальние склоны неподвижны. */
    from?: number
    to?: number
  }
  zones?: readonly LivingZone[]
  rays?: {
    /** Источник света в пикселях кадра, может лежать за его пределами. */
    x: number
    y: number
    strength: number
    /** Сколько лучей расходится от источника. */
    density?: number
    color?: readonly [number, number, number]
  }
}

const KEY_INDEX: Record<ZoneKey, number> = { all: 0, bright: 1, blue: 2, light: 3, sky: 4 }
const { width: W, height: H } = DESKTOP_STAGE

/** Переводит описание в пикселях кадра в значения для шейдера (доли кадра). */
export function toUniforms(effects: LivingEffects) {
  const zoneRect = new Float32Array(MAX_ZONES * 4)
  const zoneFlow = new Float32Array(MAX_ZONES * 4)
  const zoneExtra = new Float32Array(MAX_ZONES * 4)

  effects.zones?.slice(0, MAX_ZONES).forEach((zone, index) => {
    const [x, y, width, height] = zone.rect
    const [dx, dy] = zone.direction ?? [0, 0]
    const ripple = zone.kind === 'ripple'
    zoneRect.set([x / W, y / H, (x + width) / W, (y + height) / H], index * 4)
    zoneFlow.set([dx / W, dy / H, 1 / (zone.period ?? 6), KEY_INDEX[zone.key]], index * 4)
    zoneExtra.set(
      [
        (zone.feather ?? 40) / W,
        zone.threshold ?? 0.5,
        ripple ? 1 : 0,
        ripple ? (zone.amount ?? 2) / W : (zone.amount ?? 0.25),
      ],
      index * 4,
    )
  })

  const { wind, rays } = effects
  return {
    wind: new Float32Array([
      (wind?.strength ?? 0) / W,
      wind?.threshold ?? 0.04,
      (wind?.from ?? 0) / H,
      (wind?.to ?? 0) / H,
    ]),
    zoneRect,
    zoneFlow,
    zoneExtra,
    rays: new Float32Array([
      (rays?.x ?? 0) / W,
      (rays?.y ?? 0) / H,
      rays?.strength ?? 0,
      rays?.density ?? 9,
    ]),
    rayColor: new Float32Array(rays?.color ?? [1, 0.93, 0.7]),
  }
}
