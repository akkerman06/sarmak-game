import { useCallback, useEffect, useReducer } from 'react'
import type { WordPair } from '@/shared/api'
import {
  createDeck,
  createInitialState,
  gameReducer,
  isMismatchShown,
  type GameState,
} from './engine'

export interface MatchingPairsGameOptions {
  /** Сколько несовпавшая пара остаётся открытой. */
  mismatchDelayMs?: number
  /** Как часто обновляется таймер раунда. */
  tickIntervalMs?: number
  /** Начать раунд сразу после раскладки, без отдельной кнопки. */
  autoStart?: boolean
}

export interface MatchingPairsGame {
  state: GameState
  start: () => void
  flip: (cardId: string) => void
  pause: () => void
  resume: () => void
  restart: () => void
}

/**
 * Связывает чистую игровую логику с React: хранит состояние раунда,
 * ведёт таймер и переворачивает несовпавшую пару обратно.
 */
export function useMatchingPairsGame(
  pairs: readonly WordPair[],
  { mismatchDelayMs = 900, tickIntervalMs = 250, autoStart = false }: MatchingPairsGameOptions = {},
): MatchingPairsGame {
  const [state, dispatch] = useReducer(gameReducer, pairs, (initialPairs) =>
    createInitialState(createDeck(initialPairs)),
  )

  useEffect(() => {
    if (autoStart) dispatch({ type: 'start' })
  }, [autoStart])

  const mismatchShown = isMismatchShown(state)
  useEffect(() => {
    if (!mismatchShown) return
    const timeout = setTimeout(() => dispatch({ type: 'hideMismatch' }), mismatchDelayMs)
    return () => clearTimeout(timeout)
  }, [mismatchShown, mismatchDelayMs])

  const playing = state.phase === 'playing'
  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const interval = setInterval(() => {
      const now = performance.now()
      dispatch({ type: 'tick', deltaMs: Math.round(now - last) })
      last = now
    }, tickIntervalMs)
    return () => clearInterval(interval)
  }, [playing, tickIntervalMs])

  // Вкладка ушла в фон: ставим раунд на паузу, чтобы время не шло впустую.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) dispatch({ type: 'pause' })
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  const start = useCallback(() => dispatch({ type: 'start' }), [])
  const flip = useCallback((cardId: string) => dispatch({ type: 'flip', cardId }), [])
  const pause = useCallback(() => dispatch({ type: 'pause' }), [])
  const resume = useCallback(() => dispatch({ type: 'resume' }), [])
  const restart = useCallback(
    () => dispatch({ type: 'restart', cards: createDeck(pairs) }),
    [pairs],
  )

  return { state, start, flip, pause, resume, restart }
}
