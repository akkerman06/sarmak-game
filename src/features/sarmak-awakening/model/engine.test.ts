import { describe, expect, it } from 'vitest'
import type { SarmakAwakeningRound } from '@/shared/api'
import { demoAwakening } from '@/shared/api/mock/fixtures'
import {
  countAwake,
  createAwakeningReducer,
  initialAwakeningState,
  isStageComplete,
  isWordDone,
  type AwakeningAction,
  type AwakeningState,
} from './engine'

const round: SarmakAwakeningRound = {
  roundId: 'round-1',
  activityId: 'activity-1',
  ...demoAwakening,
}
const reducer = createAwakeningReducer(round)

const play = (state: AwakeningState, ...actions: AwakeningAction[]) =>
  actions.reduce(reducer, state)

const learnWords = (): AwakeningAction[] =>
  round.words.flatMap((word) => [
    { type: 'listen', id: word.id },
    { type: 'speak', id: word.id },
  ])
const hearSentences = (): AwakeningAction[] =>
  round.sentences.map((sentence) => ({ type: 'listen', id: sentence.id }))
const learnSpotlight = (): AwakeningAction[] => [
  { type: 'listen', id: round.spotlight.word.id },
  { type: 'speak', id: round.spotlight.word.id },
  { type: 'listen', id: round.spotlight.sentence.id },
]
const matchAllPairs = (): AwakeningAction[] =>
  round.pairs.flatMap((pair) => [
    { type: 'pick', side: 'native', pairId: pair.id },
    { type: 'pick', side: 'translation', pairId: pair.id },
  ])
const toPairs = () =>
  play(
    initialAwakeningState,
    ...learnWords(),
    { type: 'advance' },
    ...hearSentences(),
    { type: 'advance' },
    ...learnSpotlight(),
    { type: 'advance' },
  )

describe('пробуждение саьрмака: правила', () => {
  it('слово будит саьрмака только после прослушивания и произношения', () => {
    const [first] = round.words
    const heard = play(initialAwakeningState, { type: 'listen', id: first!.id })
    expect(isWordDone(heard, first!.id)).toBe(false)
    expect(countAwake(round, heard).awake).toBe(0)

    const spoken = play(heard, { type: 'speak', id: first!.id })
    expect(isWordDone(spoken, first!.id)).toBe(true)
    expect(countAwake(round, spoken)).toEqual({ awake: 1, total: 6 })
  })

  it('повторное прослушивание ничего не меняет', () => {
    const once = play(initialAwakeningState, { type: 'listen', id: 'word-march' })
    expect(play(once, { type: 'listen', id: 'word-march' }).heard).toBe(once.heard)
  })

  it('не пускает на следующий этап, пока задания не выполнены', () => {
    const early = play(initialAwakeningState, { type: 'advance' })
    expect(early.stage).toBe('words')

    const ready = play(initialAwakeningState, ...learnWords())
    expect(isStageComplete(round, ready)).toBe(true)
    expect(play(ready, { type: 'advance' }).stage).toBe('sentences')
  })

  it('проходит этапы по порядку до пар', () => {
    const state = toPairs()
    expect(state.stage).toBe('pairs')
    expect(countAwake(round, state).awake).toBe(5)
    // Стрелка с этапа пар не уводит: нужен «Отправить ответы».
    expect(play(state, { type: 'advance' }).stage).toBe('pairs')
  })

  it('засчитывает верную пару и снимает выбор', () => {
    const state = play(
      toPairs(),
      { type: 'pick', side: 'native', pairId: 'green' },
      { type: 'pick', side: 'translation', pairId: 'green' },
    )
    expect(state.matchedPairIds).toEqual(['green'])
    expect(state.selection).toEqual({ native: null, translation: null })
    expect(state).toMatchObject({ attempts: 1, mistakes: 0, mismatch: false })
  })

  it('отмечает ошибку и ждёт, пока её уберут', () => {
    const wrong = play(
      toPairs(),
      { type: 'pick', side: 'native', pairId: 'green' },
      { type: 'pick', side: 'translation', pairId: 'red' },
    )
    expect(wrong).toMatchObject({ mismatch: true, attempts: 1, mistakes: 1 })
    // Пока ошибка на экране, новые нажатия не принимаются.
    expect(play(wrong, { type: 'pick', side: 'native', pairId: 'white' })).toBe(wrong)

    const cleared = play(wrong, { type: 'clearMismatch' })
    expect(cleared.selection).toEqual({ native: null, translation: null })
    expect(cleared.matchedPairIds).toEqual([])
  })

  it('позволяет передумать: снять выбор или выбрать другую плашку в колонке', () => {
    const picked = play(toPairs(), { type: 'pick', side: 'native', pairId: 'green' })
    expect(
      play(picked, { type: 'pick', side: 'native', pairId: 'green' }).selection.native,
    ).toBeNull()
    expect(play(picked, { type: 'pick', side: 'native', pairId: 'red' }).selection.native).toBe(
      'red',
    )
  })

  it('не даёт выбрать уже найденную пару', () => {
    const matched = play(
      toPairs(),
      { type: 'pick', side: 'native', pairId: 'green' },
      { type: 'pick', side: 'translation', pairId: 'green' },
    )
    expect(play(matched, { type: 'pick', side: 'native', pairId: 'green' })).toBe(matched)
  })

  it('завершает игру отправкой ответов, когда все пары найдены', () => {
    const early = play(toPairs(), { type: 'submit' })
    expect(early.stage).toBe('pairs')

    const done = play(toPairs(), ...matchAllPairs())
    expect(countAwake(round, done)).toEqual({ awake: 6, total: 6 })
    expect(play(done, { type: 'submit' }).stage).toBe('finished')
  })

  it('считает время, пока игра не закончена', () => {
    const running = play(initialAwakeningState, { type: 'tick', deltaMs: 400 })
    expect(running.elapsedMs).toBe(400)

    const finished = play(toPairs(), ...matchAllPairs(), { type: 'submit' })
    expect(play(finished, { type: 'tick', deltaMs: 400 }).elapsedMs).toBe(finished.elapsedMs)
  })
})
