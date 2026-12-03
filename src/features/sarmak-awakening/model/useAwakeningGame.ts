import { useEffect, useMemo, useReducer } from 'react'
import type { SarmakAwakeningRound } from '@/shared/api'
import {
  createAwakeningReducer,
  initialAwakeningState,
  type AwakeningAction,
  type AwakeningState,
} from './engine'

/** Сколько несовпавшие плашки остаются подсвеченными красным. */
const MISMATCH_DELAY_MS = 750
const TICK_INTERVAL_MS = 250

/**
 * Связывает правила игры с React: хранит состояние раунда, ведёт таймер
 * и сам убирает подсветку ошибки на этапе с парами.
 */
export function useAwakeningGame(round: SarmakAwakeningRound): {
  state: AwakeningState
  dispatch: (action: AwakeningAction) => void
} {
  const reducer = useMemo(() => createAwakeningReducer(round), [round])
  const [state, dispatch] = useReducer(reducer, initialAwakeningState)

  useEffect(() => {
    if (!state.mismatch) return
    const timeout = setTimeout(() => dispatch({ type: 'clearMismatch' }), MISMATCH_DELAY_MS)
    return () => clearTimeout(timeout)
  }, [state.mismatch])

  const running = state.stage !== 'finished'
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const interval = setInterval(() => {
      // Пока вкладка скрыта, время раунда не идёт.
      const now = performance.now()
      if (!document.hidden) dispatch({ type: 'tick', deltaMs: Math.round(now - last) })
      last = now
    }, TICK_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [running])

  return { state, dispatch }
}
