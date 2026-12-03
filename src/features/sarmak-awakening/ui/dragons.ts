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

/** Глаз проснувшегося саьрмака: по этим размерам ложатся веко и подвижный зрачок. */
export interface DragonEye {
  /** Центр и полуоси глаза в слое. */
  center: readonly [number, number]
  radius: readonly [number, number]
  /** Центр и полуоси радужки со зрачком: этот кусок растра двигается за указателем. */
  iris: readonly [number, number]
  irisRadius: readonly [number, number]
}

export interface DragonSpec {
  asleep: DragonPose & {
    /** Где у спящего приоткрывается глаз: центр, ширина и наклон в градусах. */
    peek: { center: readonly [number, number]; width: number; tilt: number }
  }
  awake: DragonPose & {
    eyes: readonly [DragonEye, DragonEye]
    /** Заливка белка под сдвинутой радужкой. */
    sclera: string
    /** На сколько пикселей радужка уходит от середины за указателем. */
    travel: readonly [number, number]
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
 * положение глаз, радужек и пасти измерено по растрам.
 */
export const DRAGONS: Record<DragonKind, DragonSpec> = {
  dark: {
    asleep: {
      src: darkAsleep,
      width: 425,
      height: 270,
      dx: -6,
      sink: 130,
      peek: { center: [156, 161], width: 34, tilt: 12 },
    },
    awake: {
      src: darkAwake,
      width: 299,
      height: 420,
      dx: 0,
      sink: 138,
      eyes: [
        { center: [102, 164], radius: [23, 27], iris: [110, 168], irisRadius: [16, 21] },
        { center: [195, 164], radius: [23, 27], iris: [187, 168], irisRadius: [16, 21] },
      ],
      sclera: 'linear-gradient(170deg, #f9dfae 30%, #f3a852)',
      travel: [5, 3],
      lid: '#3a302d',
      mouth: [148, 207],
      blinkSeconds: 4.6,
    },
  },
  green: {
    asleep: {
      src: greenAsleep,
      width: 438,
      height: 242,
      dx: 5,
      sink: 121,
      peek: { center: [110, 157], width: 30, tilt: 8 },
    },
    awake: {
      src: greenAwake,
      width: 399,
      height: 494,
      dx: 0,
      sink: 167,
      eyes: [
        { center: [163, 191], radius: [12, 14], iris: [168, 190], irisRadius: [9, 13] },
        { center: [239, 191], radius: [12, 14], iris: [234, 190], irisRadius: [9, 13] },
      ],
      sclera: 'linear-gradient(#fbf6ee, #efe1d2)',
      travel: [2.5, 1.5],
      lid: '#2f4a1e',
      mouth: [200, 216],
      blinkSeconds: 5.4,
    },
  },
  brown: {
    asleep: {
      src: brownAsleep,
      width: 445,
      height: 275,
      dx: 0,
      sink: 136,
      peek: { center: [155, 166], width: 34, tilt: 10 },
    },
    awake: {
      src: brownAwake,
      width: 372,
      height: 514,
      dx: -3,
      sink: 119,
      eyes: [
        { center: [153, 242], radius: [15, 19], iris: [156, 243], irisRadius: [11, 15] },
        { center: [232, 242], radius: [15, 19], iris: [229, 243], irisRadius: [11, 15] },
      ],
      sclera: 'linear-gradient(170deg, #f5e6c8 30%, #dba968)',
      travel: [3, 2],
      lid: '#3f3021',
      mouth: [192, 271],
      blinkSeconds: 3.9,
    },
  },
}
