import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

// jsdom не реализует ResizeObserver, а сцена Stage на него опирается.
class ResizeObserverStub implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub

// В jsdom нет matchMedia. Тесты идут в режиме «уменьшить движение»:
// так не запускаются частицы на canvas и покадровые пересчёты.
window.matchMedia ??= (query: string) =>
  ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }) as unknown as MediaQueryList

// Предупреждения React (повторяющиеся ключи, обновления вне act) считаются
// ошибкой теста: в продакшен-сборке они молчат и превращаются в баги на экране.
const reportConsoleError = console.error.bind(console)
console.error = (...args: unknown[]) => {
  reportConsoleError(...args)
  throw new Error(`console.error в тесте: ${String(args[0])}`)
}
