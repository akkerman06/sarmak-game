import { createContext, useContext } from 'react'
import type { BurstOptions } from './particleField'

export interface AmbientApi {
  /** Вспышка искр в точке кадра. Вне живого фона вызов ничего не делает. */
  burst: (x: number, y: number, options?: BurstOptions) => void
}

export const AmbientContext = createContext<AmbientApi>({ burst: () => {} })

export const useAmbient = () => useContext(AmbientContext)
