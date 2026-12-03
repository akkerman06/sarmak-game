/** Генератор случайных чисел в диапазоне [0, 1). Совместим с Math.random. */
export type Rng = () => number

/**
 * Детерминированный генератор (mulberry32). Один и тот же seed даёт одну
 * и ту же последовательность, это нужно для тестов и воспроизводимых раскладок.
 */
export function createSeededRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Перемешивание Фишера-Йетса. Возвращает новый массив, исходный не меняет. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const current = result[i] as T
    result[i] = result[j] as T
    result[j] = current
  }
  return result
}
