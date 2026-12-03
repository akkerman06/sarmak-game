/**
 * Игровая логика «Совпадающих пар».
 *
 * Чистые функции без React, таймеров и сети: состояние на входе,
 * новое состояние на выходе. Благодаря этому правила легко тестировать,
 * а при необходимости ту же логику можно запускать на backend для проверки
 * результата раунда.
 */
import type { Language, WordPair } from '@/shared/api'
import { shuffle, type Rng } from '@/shared/lib'

export interface Card {
  /** Уникальный идентификатор карточки на поле. */
  id: string
  /** Идентификатор пары. У двух карточек одной пары он совпадает. */
  pairId: string
  text: string
  lang: Language
}

export type GamePhase = 'ready' | 'playing' | 'paused' | 'finished'

export interface GameState {
  /** Карточки в порядке раскладки. Порядок не меняется до конца раунда. */
  cards: readonly Card[]
  /** Открытые, но ещё не совпавшие карточки: от нуля до двух. */
  revealedIds: readonly string[]
  matchedPairIds: readonly string[]
  moves: number
  mistakes: number
  elapsedMs: number
  phase: GamePhase
}

export type GameAction =
  | { type: 'start' }
  | { type: 'flip'; cardId: string }
  | { type: 'hideMismatch' }
  | { type: 'tick'; deltaMs: number }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'restart'; cards: readonly Card[] }

/** Раскладывает пары в перемешанную колоду: по две карточки на пару. */
export function createDeck(pairs: readonly WordPair[], rng?: Rng): Card[] {
  const cards = pairs.flatMap((pair) =>
    pair.sides.map((side, index) => ({
      id: `${pair.id}:${index}`,
      pairId: pair.id,
      text: side.text,
      lang: side.lang,
    })),
  )
  return shuffle(cards, rng)
}

export function createInitialState(cards: readonly Card[]): GameState {
  return {
    cards,
    revealedIds: [],
    matchedPairIds: [],
    moves: 0,
    mistakes: 0,
    elapsedMs: 0,
    phase: 'ready',
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'start':
      return state.phase === 'ready' ? { ...state, phase: 'playing' } : state

    case 'flip':
      return flip(state, action.cardId)

    case 'hideMismatch':
      return isMismatchShown(state) ? { ...state, revealedIds: [] } : state

    case 'tick':
      return state.phase === 'playing' && action.deltaMs > 0
        ? { ...state, elapsedMs: state.elapsedMs + action.deltaMs }
        : state

    case 'pause':
      return state.phase === 'playing' ? { ...state, phase: 'paused' } : state

    case 'resume':
      return state.phase === 'paused' ? { ...state, phase: 'playing' } : state

    case 'restart':
      return createInitialState(action.cards)
  }
}

function flip(state: GameState, cardId: string): GameState {
  if (state.phase !== 'playing') return state
  // Пока показана несовпавшая пара, поле заблокировано.
  if (state.revealedIds.length >= 2) return state
  if (state.revealedIds.includes(cardId)) return state

  const card = state.cards.find((item) => item.id === cardId)
  if (!card || state.matchedPairIds.includes(card.pairId)) return state

  const [firstId] = state.revealedIds
  if (firstId === undefined) return { ...state, revealedIds: [cardId] }

  const first = state.cards.find((item) => item.id === firstId)
  const moves = state.moves + 1

  if (first?.pairId !== card.pairId) {
    return { ...state, moves, mistakes: state.mistakes + 1, revealedIds: [firstId, cardId] }
  }

  const matchedPairIds = [...state.matchedPairIds, card.pairId]
  const finished = matchedPairIds.length === countPairs(state)
  return {
    ...state,
    moves,
    matchedPairIds,
    revealedIds: [],
    phase: finished ? 'finished' : state.phase,
  }
}

export function countPairs(state: GameState): number {
  return state.cards.length / 2
}

/** Доля найденных пар от 0 до 1. Питает полосу прогресса над полем. */
export function selectProgress(state: GameState): number {
  const total = countPairs(state)
  return total === 0 ? 0 : state.matchedPairIds.length / total
}

/** Открыты две разные карточки, и их нужно перевернуть обратно. */
export function isMismatchShown(state: GameState): boolean {
  return state.revealedIds.length === 2
}

export type CardView = 'hidden' | 'revealed' | 'matched'

export function selectCardView(state: GameState, card: Card): CardView {
  if (state.matchedPairIds.includes(card.pairId)) return 'matched'
  if (state.revealedIds.includes(card.id)) return 'revealed'
  return 'hidden'
}
