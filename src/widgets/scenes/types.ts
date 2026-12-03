import type { ComponentType } from 'react'
import type { LivingEffects, ParticleLayer, ResponsiveImage } from '@/shared/ui'

/** Описание живого фона экрана: иллюстрация, частицы и декор поверх неё. */
export interface SceneConfig {
  background: ResponsiveImage
  /** Движение внутри самой иллюстрации: ветер, вода, облака, лучи. */
  effects?: LivingEffects
  /** Глубина параллакса фона в пикселях. Ноль делает фон неподвижным. */
  depth: number
  particles: readonly ParticleLayer[]
  /** Свечения, лучи, туман в координатах кадра. Движутся вместе с фоном. */
  Decor?: ComponentType
}
