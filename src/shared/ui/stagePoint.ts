/**
 * Центр элемента в координатах кадра 1440×1024. Нужен, чтобы запускать
 * искры живого фона точно из-под кнопки при любом масштабе сцены.
 */
export function stagePoint(element: Element): { x: number; y: number } | null {
  const stage = element.closest<HTMLElement>('[data-stage]')
  if (!stage || !stage.offsetWidth) return null
  const frame = stage.getBoundingClientRect()
  const box = element.getBoundingClientRect()
  const scale = frame.width / stage.offsetWidth
  if (!scale) return null
  return {
    x: (box.left + box.width / 2 - frame.left) / scale,
    y: (box.top + box.height / 2 - frame.top) / scale,
  }
}
