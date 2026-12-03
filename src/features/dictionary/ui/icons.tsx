import type { SVGProps } from 'react'

/** Значки словаря. Контурные, 24×24, цвет берётся из currentColor. */
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export function SearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="10.8" cy="10.8" r="7.3" />
      <path d="m16.2 16.2 5 5" />
    </svg>
  )
}

export function SwapIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M4 8h16l-4-4m4 4-4 4" />
      <path d="M20 16H4l4 4m-4-4 4-4" />
    </svg>
  )
}

export function TranslateIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3.5 6.5h9M8 4.5v2M10.6 6.5C10 9.6 7.8 12 4.4 13.6M5.9 9.6c1 1.8 2.5 3.1 4.8 3.9" />
      <path d="m12.2 20 3.9-8.4L20 20M13.6 17.2h5" />
    </svg>
  )
}

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

const STAR =
  'M12 2.8l2.85 5.8 6.4.93-4.63 4.51 1.09 6.37L12 17.4l-5.71 3.01 1.09-6.37L2.75 9.53l6.4-.93z'

/** Звезда избранного: золотая заливка или контур. */
export function StarIcon({ filled, ...props }: SVGProps<SVGSVGElement> & { filled: boolean }) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      <defs>
        <linearGradient id="dictionary-star-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset="0.55" stopColor="#f2c44e" />
          <stop offset="1" stopColor="#b9801f" />
        </linearGradient>
      </defs>
      <path
        d={STAR}
        fill={filled ? 'url(#dictionary-star-gold)' : 'none'}
        stroke={filled ? '#8f6418' : 'currentColor'}
      />
    </svg>
  )
}
