import brownAsleep from '@/shared/assets/games/sarmak-awakening/dragon-brown-asleep@2x.webp'
import brownAwake from '@/shared/assets/games/sarmak-awakening/dragon-brown-awake@2x.webp'
import darkAsleep from '@/shared/assets/games/sarmak-awakening/dragon-dark-asleep@2x.webp'
import darkAwake from '@/shared/assets/games/sarmak-awakening/dragon-dark-awake@2x.webp'
import greenAsleep from '@/shared/assets/games/sarmak-awakening/dragon-green-asleep@2x.webp'
import greenAwake from '@/shared/assets/games/sarmak-awakening/dragon-green-awake@2x.webp'

export type DragonKind = 'dark' | 'green' | 'brown'

export interface DragonPose {
  src: string
  /** Размер слоя в макете. */
  width: number
  height: number
  /** Смещение центра слоя от оси саьрмака. */
  dx: number
  /** На сколько низ слоя опущен ниже линии, на которой саьрмак сидит (верх карточки). */
  sink: number
}

export interface DragonSpec {
  asleep: DragonPose
  awake: DragonPose & {
    /** Центры глаз в слое, по ним ложатся веки для моргания. */
    eyes: readonly [readonly [number, number], readonly [number, number]]
    /** Полуоси глаза. */
    eye: readonly [number, number]
    /** Цвет века, снят с чешуи над глазами. */
    lid: string
    /** Пасть: отсюда вырывается пламя. */
    mouth: readonly [number, number]
    /** Период моргания, у каждого саьрмака свой. */
    blinkSeconds: number
  }
}

/**
 * Три саьрмака из макета. Размеры и посадка взяты из шагов 4 и 5 игры,
 * положение глаз и пасти измерено по растрам.
 */
export const DRAGONS: Record<DragonKind, DragonSpec> = {
  dark: {
    asleep: { src: darkAsleep, width: 425, height: 270, dx: -6, sink: 130 },
    awake: {
      src: darkAwake,
      width: 299,
      height: 420,
      dx: 0,
      sink: 138,
      eyes: [
        [101, 164],
        [195, 164],
      ],
      eye: [25, 29],
      lid: '#3a302d',
      mouth: [148, 207],
      blinkSeconds: 4.6,
    },
  },
  green: {
    asleep: { src: greenAsleep, width: 438, height: 242, dx: 5, sink: 121 },
    awake: {
      src: greenAwake,
      width: 399,
      height: 494,
      dx: 0,
      sink: 167,
      eyes: [
        [162, 188],
        [240, 188],
      ],
      eye: [17, 20],
      lid: '#2f4a1e',
      mouth: [200, 216],
      blinkSeconds: 5.4,
    },
  },
  brown: {
    asleep: { src: brownAsleep, width: 445, height: 275, dx: 0, sink: 136 },
    awake: {
      src: brownAwake,
      width: 372,
      height: 514,
      dx: -3,
      sink: 119,
      eyes: [
        [153, 242],
        [232, 242],
      ],
      eye: [16, 20],
      lid: '#3f3021',
      mouth: [192, 271],
      blinkSeconds: 3.9,
    },
  },
}
