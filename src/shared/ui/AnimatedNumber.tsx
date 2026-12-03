import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@/shared/lib'

interface AnimatedNumberProps {
  value: number
  /** Длительность пересчёта в миллисекундах. */
  duration?: number
}

/**
 * Число, которое при изменении плавно досчитывает до нового значения.
 * Экранным читалкам отдаётся сразу итог: подпись задаёт родитель.
 */
export function AnimatedNumber({ value, duration = 700 }: AnimatedNumberProps) {
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)

  useEffect(() => {
    const from = shownRef.current
    if (from === value || prefersReducedMotion()) return

    const startedAt = performance.now()
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, (now - startedAt) / duration)
      // Замедление к концу: счёт быстро разгоняется и мягко останавливается.
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(from + (value - from) * eased)
      shownRef.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  // Если анимации отключены в системе, показываем значение без пересчёта.
  return <>{prefersReducedMotion() ? value : shown}</>
}
