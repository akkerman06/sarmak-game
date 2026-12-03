import { describe, expect, it } from 'vitest'
import type { WordPair } from '@/shared/api'
import { createSeededRng } from '@/shared/lib'
import {
  createDeck,
  createInitialState,
  gameReducer,
  isMismatchShown,
  selectCardView,
  selectProgress,
  type Card,
  type GameAction,
  type GameState,
} from './engine'

const pairs: WordPair[] = [
  {
    id: 'water',
    sides: [
      { text: 'вода', lang: 'ru' },
      { text: 'хий', lang: 'inh' },
    ],
  },
  {
    id: 'sun',
    sides: [
      { text: 'солнце', lang: 'ru' },
      { text: 'малх', lang: 'inh' },
    ],
  },
]

// Раскладка без перемешивания, чтобы тесты читались по идентификаторам.
const cards: Card[] = [
  { id: 'water:0', pairId: 'water', text: 'вода', lang: 'ru' },
  { id: 'water:1', pairId: 'water', text: 'хий', lang: 'inh' },
  { id: 'sun:0', pairId: 'sun', text: 'солнце', lang: 'ru' },
  { id: 'sun:1', pairId: 'sun', text: 'малх', lang: 'inh' },
]

function play(actions: GameAction[], from: GameState = createInitialState(cards)): GameState {
  return actions.reduce(gameReducer, from)
}

const flip = (cardId: string): GameAction => ({ type: 'flip', cardId })

describe('createDeck', () => {
  it('кладёт на поле по две карточки на каждую пару', () => {
    const deck = createDeck(pairs, createSeededRng(1))

    expect(deck).toHaveLength(4)
    expect(
      deck
        .filter((card) => card.pairId === 'water')
        .map((card) => card.text)
        .sort(),
    ).toEqual(['вода', 'хий'])
    expect(new Set(deck.map((card) => card.id)).size).toBe(4)
  })

  it('даёт одинаковую раскладку при одинаковом seed', () => {
    const first = createDeck(pairs, createSeededRng(42)).map((card) => card.id)
    const second = createDeck(pairs, createSeededRng(42)).map((card) => card.id)

    expect(first).toEqual(second)
  })
})

describe('gameReducer', () => {
  it('не открывает карточки, пока раунд не начат', () => {
    const state = play([flip('water:0')])

    expect(state.revealedIds).toEqual([])
  })

  it('открывает первую карточку без засчитывания хода', () => {
    const state = play([{ type: 'start' }, flip('water:0')])

    expect(state.revealedIds).toEqual(['water:0'])
    expect(state.moves).toBe(0)
    expect(selectCardView(state, cards[0]!)).toBe('revealed')
  })

  it('засчитывает совпавшую пару и освобождает поле', () => {
    const state = play([{ type: 'start' }, flip('water:0'), flip('water:1')])

    expect(state.matchedPairIds).toEqual(['water'])
    expect(state.revealedIds).toEqual([])
    expect(state.moves).toBe(1)
    expect(state.mistakes).toBe(0)
    expect(selectProgress(state)).toBe(0.5)
    expect(selectCardView(state, cards[1]!)).toBe('matched')
  })

  it('считает ошибку и блокирует поле, пока показана несовпавшая пара', () => {
    const mismatch = play([{ type: 'start' }, flip('water:0'), flip('sun:0')])

    expect(isMismatchShown(mismatch)).toBe(true)
    expect(mismatch.mistakes).toBe(1)

    const blocked = gameReducer(mismatch, flip('sun:1'))
    expect(blocked).toBe(mismatch)

    const hidden = gameReducer(mismatch, { type: 'hideMismatch' })
    expect(hidden.revealedIds).toEqual([])
    expect(hidden.matchedPairIds).toEqual([])
  })

  it('игнорирует повторное нажатие на ту же карточку', () => {
    const state = play([{ type: 'start' }, flip('water:0'), flip('water:0')])

    expect(state.revealedIds).toEqual(['water:0'])
    expect(state.moves).toBe(0)
  })

  it('игнорирует нажатие на уже найденную пару и на неизвестную карточку', () => {
    const matched = play([{ type: 'start' }, flip('water:0'), flip('water:1')])

    expect(gameReducer(matched, flip('water:0'))).toBe(matched)
    expect(gameReducer(matched, flip('missing'))).toBe(matched)
  })

  it('завершает раунд, когда найдены все пары', () => {
    const state = play([
      { type: 'start' },
      flip('water:0'),
      flip('water:1'),
      flip('sun:1'),
      flip('sun:0'),
    ])

    expect(state.phase).toBe('finished')
    expect(selectProgress(state)).toBe(1)
    expect(state.moves).toBe(2)
  })

  it('считает время только во время игры', () => {
    const ready = play([{ type: 'tick', deltaMs: 500 }])
    expect(ready.elapsedMs).toBe(0)

    const playing = play([{ type: 'start' }, { type: 'tick', deltaMs: 500 }])
    expect(playing.elapsedMs).toBe(500)

    const paused = play([{ type: 'pause' }, { type: 'tick', deltaMs: 500 }], playing)
    expect(paused.elapsedMs).toBe(500)
    expect(paused.phase).toBe('paused')
  })

  it('на паузе не открывает карточки и продолжает после возобновления', () => {
    const paused = play([{ type: 'start' }, { type: 'pause' }, flip('water:0')])
    expect(paused.revealedIds).toEqual([])

    const resumed = play([{ type: 'resume' }, flip('water:0')], paused)
    expect(resumed.revealedIds).toEqual(['water:0'])
  })

  it('начинает раунд заново с новой раскладкой', () => {
    const finished = play([{ type: 'start' }, flip('water:0'), flip('sun:0')])
    const reversed = [...cards].reverse()

    const restarted = gameReducer(finished, { type: 'restart', cards: reversed })

    expect(restarted).toEqual(createInitialState(reversed))
  })
})
