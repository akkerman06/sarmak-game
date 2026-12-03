import type { CSSProperties } from 'react'
import awakeningAvif1x from '@/shared/assets/games/sarmak-awakening/background@1x.avif'
import awakeningFallback from '@/shared/assets/games/sarmak-awakening/background@1x.webp'
import awakeningAvif2x from '@/shared/assets/games/sarmak-awakening/background@2x.avif'
import awakeningBlur from '@/shared/assets/games/sarmak-awakening/background@blur.webp'
import dictionaryAvif1x from '@/shared/assets/screens/dictionary/background@1x.avif'
import dictionaryFallback from '@/shared/assets/screens/dictionary/background@1x.webp'
import dictionaryAvif2x from '@/shared/assets/screens/dictionary/background@2x.avif'
import dictionaryBlur from '@/shared/assets/screens/dictionary/background@blur.webp'
import sunsetAvif1x from '@/shared/assets/games/matching-pairs/background@1x.avif'
import sunsetFallback from '@/shared/assets/games/matching-pairs/background@1x.webp'
import sunsetAvif2x from '@/shared/assets/games/matching-pairs/background@2x.avif'
import sunsetBlur from '@/shared/assets/games/matching-pairs/background@blur.webp'
import locationAvif1x from '@/shared/assets/screens/location/background@1x.avif'
import locationFallback from '@/shared/assets/screens/location/background@1x.webp'
import locationAvif2x from '@/shared/assets/screens/location/background@2x.avif'
import locationBlur from '@/shared/assets/screens/location/background@blur.webp'
import loginAvif1x from '@/shared/assets/screens/login/background@1x.avif'
import loginFallback from '@/shared/assets/screens/login/background@1x.webp'
import loginAvif2x from '@/shared/assets/screens/login/background@2x.avif'
import loginBlur from '@/shared/assets/screens/login/background@blur.webp'
import mapAvif1x from '@/shared/assets/screens/map/background@1x.avif'
import mapFallback from '@/shared/assets/screens/map/background@1x.webp'
import mapAvif2x from '@/shared/assets/screens/map/background@2x.avif'
import mapBlur from '@/shared/assets/screens/map/background@blur.webp'
import styles from './decor.module.css'
import { Bird, Butterfly } from './livingDecor'
import type { SceneConfig } from './types'

/** Положение, размер и ритм элемента декора в координатах кадра. */
function place(
  x: number,
  y: number,
  width: number,
  height: number,
  vars: Record<string, string> = {},
): CSSProperties {
  return { left: x, top: y, width, height, ...vars } as CSSProperties
}

const WARM = '255, 214, 120'
const FIREFLY = '226, 255, 130'

/** Ночная долина на экране входа: звёзды, огни башен, светлячки у реки. */
export const loginScene: SceneConfig = {
  background: {
    avif1x: loginAvif1x,
    avif2x: loginAvif2x,
    fallback: loginFallback,
    blur: loginBlur,
    width: 1440,
  },
  depth: 10,
  effects: {
    // Река течёт к зрителю и блестит под луной.
    zones: [
      {
        rect: [120, 540, 760, 484],
        kind: 'flow',
        key: 'blue',
        threshold: 0.08,
        direction: [-36, 80],
        period: 5,
        feather: 60,
        amount: 0.3,
      },
    ],
  },
  particles: [
    {
      kind: 'star',
      count: 46,
      area: { x: 0, y: 0, width: 1440, height: 340 },
      color: '214, 230, 255',
      size: [2, 5],
    },
    {
      kind: 'star',
      count: 16,
      area: { x: 70, y: 400, width: 400, height: 150 },
      color: WARM,
      size: [3, 7],
    },
    {
      kind: 'firefly',
      count: 22,
      area: { x: 0, y: 560, width: 1050, height: 440 },
      color: FIREFLY,
      size: [4, 8],
      speed: [4, 12],
    },
  ],
  Decor: function LoginDecor() {
    return (
      <>
        <div
          className={styles.glow}
          style={{
            ...place(40, 330, 470, 290, { '--period': '7s', '--low': '0.2', '--high': '0.5' }),
            background: 'radial-gradient(closest-side, rgb(255 190 90 / 45%), transparent)',
          }}
        />
        <div className={styles.star} style={place(820, 60, 150, 2)} />
        <div
          className={styles.star}
          style={place(180, 110, 110, 2, { '--period': '17s', '--delay': '8s' })}
        />
      </>
    )
  },
}

/** Закатная долина в игре: светлячки и тёплое дыхание солнца над хребтом. */
export const sunsetScene: SceneConfig = {
  background: {
    avif1x: sunsetAvif1x,
    avif2x: sunsetAvif2x,
    fallback: sunsetFallback,
    blur: sunsetBlur,
    width: 1440,
  },
  depth: 8,
  effects: {
    wind: { strength: 3.5, threshold: 0.03, from: 560, to: 1000 },
    // Закатные облака медленно плывут над хребтом.
    zones: [
      {
        rect: [0, 0, 1440, 480],
        kind: 'flow',
        key: 'light',
        threshold: 0.3,
        direction: [56, 0],
        period: 30,
        feather: 70,
        amount: 0,
      },
    ],
  },
  particles: [
    {
      kind: 'firefly',
      count: 30,
      area: { x: 0, y: 420, width: 1440, height: 600 },
      color: FIREFLY,
      size: [4, 9],
      speed: [4, 14],
    },
    {
      kind: 'mote',
      count: 14,
      area: { x: 300, y: 80, width: 900, height: 380 },
      color: '255, 200, 140',
      size: [2, 4],
      speed: [2, 6],
      drift: [6, -3],
    },
  ],
  Decor: function SunsetDecor() {
    return (
      <div
        className={styles.glow}
        style={{
          ...place(360, 250, 620, 380, { '--period': '8s', '--low': '0.25', '--high': '0.6' }),
          background: 'radial-gradient(closest-side, rgb(255 196 92 / 55%), transparent)',
        }}
      />
    )
  },
}

/** Гнездо в Малгобеке: свет сквозь листву, пыль в лучах, сияние яйца, водопад. */
export const locationScene: SceneConfig = {
  background: {
    avif1x: locationAvif1x,
    avif2x: locationAvif2x,
    fallback: locationFallback,
    blur: locationBlur,
    width: 1440,
  },
  depth: 8,
  effects: {
    wind: { strength: 5 },
    // Водопад падает, лучи пробиваются сквозь кроны.
    zones: [
      {
        rect: [450, 180, 230, 500],
        kind: 'flow',
        key: 'bright',
        threshold: 0.5,
        direction: [22, 150],
        period: 1.5,
        feather: 30,
        amount: 0.45,
      },
    ],
    rays: { x: 250, y: -160, strength: 0.2, density: 10 },
  },
  particles: [
    {
      kind: 'mote',
      count: 38,
      area: { x: 0, y: 140, width: 1440, height: 880 },
      color: '255, 236, 160',
      size: [2, 5],
      speed: [2, 8],
      drift: [3, -9],
    },
    {
      kind: 'firefly',
      count: 12,
      area: { x: 500, y: 520, width: 620, height: 380 },
      color: WARM,
      size: [4, 8],
      speed: [5, 12],
    },
  ],
  Decor: function LocationDecor() {
    return (
      <>
        <div className={styles.shaft} style={place(120, -120, 220, 1100)} />
        <div
          className={styles.shaft}
          style={place(420, -120, 160, 1000, {
            '--period': '12s',
            '--from': '17deg',
            '--to': '22deg',
          })}
        />
        <div
          className={styles.shaft}
          style={place(1020, -120, 240, 1100, {
            '--period': '10s',
            '--from': '-24deg',
            '--to': '-18deg',
          })}
        />
        <div
          className={styles.glow}
          style={{
            ...place(570, 500, 440, 400, { '--period': '4.5s', '--low': '0.35', '--high': '0.85' }),
            background: 'radial-gradient(closest-side, rgb(255 226 120 / 70%), transparent)',
          }}
        />
        <div className={styles.mist} style={place(520, 520, 190, 120)} />
        <div className={styles.mist} style={place(560, 560, 150, 100, { '--delay': '2s' })} />
        <div
          className={styles.mist}
          style={place(500, 580, 220, 130, { '--delay': '4s', '--period': '7s' })}
        />
        <Butterfly x={300} y={640} period={19} />
        <Butterfly x={1040} y={420} period={24} delay={-9} />
        <Bird y={150} period={34} delay={-6} scale={0.8} />
        {LEAVES.map(([x, period, delay, sway, scale]) => (
          <div
            key={x}
            className={`${styles.petal} ${styles.leaf}`}
            style={
              {
                left: x,
                '--period': `${period}s`,
                '--delay': `${delay}s`,
                '--sway': `${sway}px`,
                '--scale': scale,
              } as CSSProperties
            }
          />
        ))}
      </>
    )
  },
}

/** Карта региона: фон неподвижен, над ним плывут тени облаков и мерцают огни сёл. */
export const mapScene: SceneConfig = {
  background: {
    avif1x: mapAvif1x,
    avif2x: mapAvif2x,
    fallback: mapFallback,
    blur: mapBlur,
    width: 1440,
  },
  depth: 0,
  particles: [
    {
      kind: 'star',
      count: 34,
      area: { x: 230, y: 120, width: 820, height: 860 },
      color: WARM,
      size: [2, 4],
    },
    {
      kind: 'mote',
      count: 18,
      area: { x: 0, y: 0, width: 1440, height: 1024 },
      color: '210, 225, 255',
      size: [2, 4],
      speed: [2, 6],
      drift: [10, 2],
    },
  ],
  Decor: function MapDecor() {
    return (
      <>
        <div className={styles.cloud} style={place(0, 80, 620, 300)} />
        <div
          className={styles.cloud}
          style={place(0, 480, 760, 360, { '--period': '130s', '--delay': '-50s' })}
        />
        <div
          className={styles.cloud}
          style={place(0, 300, 480, 240, { '--period': '105s', '--delay': '-80s' })}
        />
      </>
    )
  },
}

/** Листья, которые ветер срывает с крон: положение, период, задержка, размах, размер. */
const LEAVES = [
  [180, 16, -2, 150, 1],
  [520, 21, -9, -110, 0.8],
  [860, 18, -14, 130, 1.1],
  [1180, 23, -5, -160, 0.9],
  [1350, 19, -11, -90, 1.2],
] as const

/** Лепестки над улицей: положение по горизонтали, период, задержка, размах, размер. */
const PETALS = [
  [90, 17, -3, 130, 1],
  [250, 13, -9, -80, 0.8],
  [470, 19, -1, 110, 1.2],
  [640, 15, -12, -120, 0.9],
  [820, 21, -6, 90, 1.1],
  [990, 14, -4, -100, 0.85],
  [1150, 18, -14, 140, 1.25],
  [1300, 16, -8, -70, 1],
  [1390, 22, -17, -150, 0.9],
] as const

/** Старый город на закате в словаре: солнце, фонарь, лепестки и тёплая пыль. */
export const dictionaryScene: SceneConfig = {
  background: {
    avif1x: dictionaryAvif1x,
    avif2x: dictionaryAvif2x,
    fallback: dictionaryFallback,
    blur: dictionaryBlur,
    width: 1440,
  },
  depth: 9,
  effects: {
    wind: { strength: 3.5, threshold: 0.08 },
    zones: [
      // Облака над крышами.
      {
        rect: [60, 0, 1100, 360],
        kind: 'flow',
        key: 'sky',
        threshold: 0.6,
        direction: [44, 0],
        period: 30,
        feather: 60,
        amount: 0,
      },
      // Отражения на мокрой мостовой дрожат.
      {
        rect: [40, 630, 1080, 250],
        kind: 'ripple',
        key: 'light',
        threshold: 0.42,
        feather: 50,
        amount: 1.6,
      },
    ],
  },
  particles: [
    {
      kind: 'mote',
      count: 40,
      area: { x: 0, y: 80, width: 1440, height: 940 },
      color: '255, 220, 150',
      size: [2, 5],
      speed: [2, 7],
      drift: [5, -6],
    },
    {
      kind: 'firefly',
      count: 12,
      area: { x: 0, y: 560, width: 1440, height: 460 },
      color: WARM,
      size: [4, 8],
      speed: [4, 10],
    },
  ],
  Decor: function DictionaryDecor() {
    return (
      <>
        <div
          className={styles.glow}
          style={{
            ...place(-140, 70, 760, 620, { '--period': '9s', '--low': '0.35', '--high': '0.75' }),
            background: 'radial-gradient(closest-side, rgb(255 206 120 / 55%), transparent)',
          }}
        />
        <div
          className={styles.shaft}
          style={place(180, -160, 200, 1200, {
            '--period': '13s',
            '--from': '-34deg',
            '--to': '-29deg',
          })}
        />
        <div
          className={styles.shaft}
          style={place(520, -160, 150, 1200, {
            '--period': '16s',
            '--from': '-36deg',
            '--to': '-31deg',
          })}
        />
        <div
          className={`${styles.glow} ${styles.flicker}`}
          style={{
            ...place(940, 400, 360, 360),
            background: 'radial-gradient(closest-side, rgb(255 190 80 / 75%), transparent)',
          }}
        />
        {PETALS.map(([x, period, delay, sway, scale]) => (
          <div
            key={x}
            className={styles.petal}
            style={
              {
                left: x,
                '--period': `${period}s`,
                '--delay': `${delay}s`,
                '--sway': `${sway}px`,
                '--scale': scale,
              } as CSSProperties
            }
          />
        ))}
        <Bird y={110} period={44} delay={-8} scale={0.7} />
        <Bird y={160} period={57} delay={-30} scale={0.55} />
      </>
    )
  },
}

/** Горная долина с башнями в «Пробуждении саьрмака»: солнце, лучи, тени облаков, пыльца. */
export const awakeningScene: SceneConfig = {
  background: {
    avif1x: awakeningAvif1x,
    avif2x: awakeningAvif2x,
    fallback: awakeningFallback,
    blur: awakeningBlur,
    width: 1440,
  },
  depth: 10,
  effects: {
    wind: { strength: 4, from: 470, to: 960 },
    zones: [
      {
        rect: [0, 0, 1440, 440],
        kind: 'flow',
        key: 'sky',
        threshold: 0.55,
        direction: [60, 0],
        period: 28,
        feather: 60,
        amount: 0,
      },
    ],
    rays: { x: -120, y: -120, strength: 0.1, density: 8 },
  },
  particles: [
    {
      kind: 'mote',
      count: 38,
      area: { x: 0, y: 120, width: 1440, height: 900 },
      color: '255, 240, 170',
      size: [2, 5],
      speed: [3, 9],
      drift: [7, -5],
    },
    {
      kind: 'firefly',
      count: 10,
      area: { x: 0, y: 700, width: 1440, height: 320 },
      color: FIREFLY,
      size: [4, 7],
      speed: [4, 10],
    },
  ],
  Decor: function AwakeningDecor() {
    return (
      <>
        <div
          className={styles.glow}
          style={{
            ...place(-220, -200, 900, 700, { '--period': '8s', '--low': '0.3', '--high': '0.7' }),
            background: 'radial-gradient(closest-side, rgb(255 236 170 / 60%), transparent)',
          }}
        />
        <div
          className={styles.shaft}
          style={place(160, -160, 210, 1150, {
            '--period': '11s',
            '--from': '-33deg',
            '--to': '-28deg',
          })}
        />
        <div
          className={styles.shaft}
          style={place(470, -160, 150, 1150, {
            '--period': '15s',
            '--from': '-35deg',
            '--to': '-30deg',
          })}
        />
        <div className={styles.cloud} style={place(-300, 180, 620, 300, { '--period': '70s' })} />
        <div
          className={styles.cloud}
          style={place(-300, 420, 760, 340, { '--period': '95s', '--delay': '-40s' })}
        />
        <Bird y={120} period={38} delay={-4} />
        <Bird y={170} period={46} delay={-21} scale={0.7} />
        <Bird y={90} period={52} delay={-33} scale={0.55} />
        <Butterfly x={240} y={860} period={21} />
        <Butterfly x={1180} y={900} period={26} delay={-11} />
      </>
    )
  },
}
