import { useSyncExternalStore } from 'react'
import { DESKTOP_STAGE, DESKTOP_STAGE_MAX_SCALE } from '@/shared/config/design'

/**
 * Текущий масштаб сцены (1 и меньше). Его выставляет Stage, а читают те,
 * кому нужен размер элемента на экране, например выбор растра нужной чёткости.
 */
/** Округление вниз гасит лишние перерисовки и не даёт взять растр крупнее нужного. */
const round = (value: number) => Math.max(0.05, Math.floor(value * 20 + 0.001) / 20)

/**
 * Начальное значение считается по окну ещё до первой отрисовки: иначе первый
 * фон на телефоне успевал бы загрузиться в размере для большого экрана.
 */
let scale =
  typeof window === 'undefined'
    ? 1
    : round(
        Math.min(
          window.innerWidth / DESKTOP_STAGE.width,
          window.innerHeight / DESKTOP_STAGE.height,
          DESKTOP_STAGE_MAX_SCALE,
        ),
      )
const listeners = new Set<() => void>()

export function setStageScale(next: number) {
  const rounded = round(next)
  if (rounded === scale) return
  scale = rounded
  listeners.forEach((listener) => listener())
}

export const getStageScale = () => scale

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useStageScale = () =>
  useSyncExternalStore(
    subscribe,
    () => scale,
    () => 1,
  )
