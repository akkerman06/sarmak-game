/**
 * Выполняет задачу, когда браузеру нечем заняться. Возвращает отмену.
 * Нужен для подготовки следующего экрана, пока игрок смотрит на текущий.
 */
export function whenIdle(task: () => void, timeoutMs = 2500): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(task, { timeout: timeoutMs })
    return () => window.cancelIdleCallback(id)
  }
  const timer = setTimeout(task, 1200)
  return () => clearTimeout(timer)
}
