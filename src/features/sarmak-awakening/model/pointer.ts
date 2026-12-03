/**
 * Положение указателя для всех, кто за ним следит (глаза саьрмаков).
 * Один обработчик на страницу, подписчики вызываются не чаще раза за кадр.
 */
type Listener = (x: number, y: number) => void

const listeners = new Set<Listener>()
let x = -1
let y = -1
let frame = 0

function onPointerMove(event: PointerEvent) {
  x = event.clientX
  y = event.clientY
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    listeners.forEach((listener) => listener(x, y))
  })
}

/** Подписывает на движение указателя. Возвращает отписку. */
export function watchPointer(listener: Listener): () => void {
  if (listeners.size === 0) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerMove, { passive: true })
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerMove)
    }
  }
}
