import { useSyncExternalStore } from 'react'

/**
 * Текущий масштаб сцены (1 и меньше). Его выставляет Stage, а читают те,
 * кому нужен размер элемента на экране, например выбор растра нужной чёткости.
 */
let scale = 1
const listeners = new Set<() => void>()

export function setStageScale(next: number) {
  // Округление гасит лишние перерисовки при плавном изменении окна.
  const rounded = Math.round(next * 20) / 20 || 0.05
  if (rounded === scale) return
  scale = rounded
  listeners.forEach((listener) => listener())
}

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
