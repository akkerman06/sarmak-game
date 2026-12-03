/**
 * Правила «Пробуждения саьрмака» без React и DOM.
 *
 * Раунд идёт по этапам: слова, предложения, слово с примером, пары.
 * На каждом этапе спит саьрмак, игрок будит его, выполняя задания этапа:
 * слово нужно прослушать и произнести, предложение прослушать,
 * пары сопоставить.
 */
import type { SarmakAwakeningRound } from '@/shared/api'

export type AwakeningStage = 'words' | 'sentences' | 'spotlight' | 'pairs' | 'finished'

/** Колонка этапа с парами: слово на ингушском или его перевод. */
export type PairSide = 'native' | 'translation'

export interface AwakeningState {
  stage: AwakeningStage
  /** Идентификаторы прослушанных слов и предложений. */
  heard: readonly string[]
  /** Идентификаторы произнесённых слов. */
  spoken: readonly string[]
  /** Выбранные плашки этапа с парами, по одной на колонку. */
  selection: Readonly<Record<PairSide, string | null>>
  /** Выбранные плашки не сошлись и сейчас подсвечены как ошибка. */
  mismatch: boolean
  matchedPairIds: readonly string[]
  /** Сколько раз игрок сводил две плашки. */
  attempts: number
  mistakes: number
  elapsedMs: number
}

export type AwakeningAction =
  | { type: 'listen'; id: string }
  | { type: 'speak'; id: string }
  | { type: 'advance' }
  | { type: 'pick'; side: PairSide; pairId: string }
  | { type: 'clearMismatch' }
  | { type: 'submit' }
  | { type: 'tick'; deltaMs: number }

const STAGE_ORDER: readonly AwakeningStage[] = [
  'words',
  'sentences',
  'spotlight',
  'pairs',
  'finished',
]

export const initialAwakeningState: AwakeningState = {
  stage: 'words',
  heard: [],
  spoken: [],
  selection: { native: null, translation: null },
  mismatch: false,
  matchedPairIds: [],
  attempts: 0,
  mistakes: 0,
  elapsedMs: 0,
}

const include = (list: readonly string[], id: string) => (list.includes(id) ? list : [...list, id])

/** Слово освоено, когда игрок его и прослушал, и произнёс. */
export const isWordDone = (state: AwakeningState, wordId: string) =>
  state.heard.includes(wordId) && state.spoken.includes(wordId)

/** Все ли задания этапа выполнены и можно ли идти дальше. */
export function isStageComplete(round: SarmakAwakeningRound, state: AwakeningState): boolean {
  switch (state.stage) {
    case 'words':
      return round.words.every((word) => isWordDone(state, word.id))
    case 'sentences':
      return round.sentences.every((sentence) => state.heard.includes(sentence.id))
    case 'spotlight':
      return (
        isWordDone(state, round.spotlight.word.id) &&
        state.heard.includes(round.spotlight.sentence.id)
      )
    case 'pairs':
      return state.matchedPairIds.length === round.pairs.length
    case 'finished':
      return true
  }
}

/** Сколько саьрмаков игрок уже разбудил за раунд и сколько их всего. */
export function countAwake(round: SarmakAwakeningRound, state: AwakeningState) {
  const stageIndex = STAGE_ORDER.indexOf(state.stage)
  const sentencesDone = round.sentences.every((sentence) => state.heard.includes(sentence.id))
  const awake =
    round.words.filter((word) => isWordDone(state, word.id)).length +
    (stageIndex >= 1 && sentencesDone ? 1 : 0) +
    (isWordDone(state, round.spotlight.word.id) ? 1 : 0) +
    (state.matchedPairIds.length === round.pairs.length ? 1 : 0)
  return { awake, total: round.words.length + 3 }
}

export function createAwakeningReducer(round: SarmakAwakeningRound) {
  return function awakeningReducer(state: AwakeningState, action: AwakeningAction): AwakeningState {
    switch (action.type) {
      case 'listen':
        return { ...state, heard: include(state.heard, action.id) }

      case 'speak':
        return { ...state, spoken: include(state.spoken, action.id) }

      case 'advance': {
        // С этапа с парами уходят кнопкой «Отправить ответы», а не стрелкой.
        if (state.stage === 'pairs' || state.stage === 'finished') return state
        if (!isStageComplete(round, state)) return state
        const next = STAGE_ORDER[STAGE_ORDER.indexOf(state.stage) + 1]
        return next ? { ...state, stage: next } : state
      }

      case 'pick': {
        if (state.stage !== 'pairs' || state.mismatch) return state
        if (state.matchedPairIds.includes(action.pairId)) return state

        // Повторное нажатие снимает выбор, нажатие на другую плашку колонки его меняет.
        const picked = state.selection[action.side] === action.pairId ? null : action.pairId
        const selection = { ...state.selection, [action.side]: picked }
        const { native, translation } = selection
        if (native === null || translation === null) return { ...state, selection }

        if (native === translation) {
          return {
            ...state,
            selection: { native: null, translation: null },
            matchedPairIds: [...state.matchedPairIds, native],
            attempts: state.attempts + 1,
          }
        }
        return {
          ...state,
          selection,
          mismatch: true,
          attempts: state.attempts + 1,
          mistakes: state.mistakes + 1,
        }
      }

      case 'clearMismatch':
        return state.mismatch
          ? { ...state, mismatch: false, selection: { native: null, translation: null } }
          : state

      case 'submit':
        return state.stage === 'pairs' && isStageComplete(round, state)
          ? { ...state, stage: 'finished' }
          : state

      case 'tick':
        return state.stage === 'finished'
          ? state
          : { ...state, elapsedMs: state.elapsedMs + action.deltaMs }
    }
  }
}
