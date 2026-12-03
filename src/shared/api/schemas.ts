/**
 * Контракт между фронтендом и backend.
 *
 * Схемы описывают форму ответов API. Типы выводятся из схем, поэтому
 * контракт и типы не расходятся. HTTP-клиент проверяет каждый ответ
 * этими схемами, и несовпадение с backend видно сразу, а не в глубине UI.
 */
import { z } from 'zod'

export const languageSchema = z.enum(['ru', 'inh'])

export const playerSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  level: z.number().int().nonnegative(),
  xp: z.number().int().nonnegative(),
  xpToNextLevel: z.number().int().positive(),
  gems: z.number().int().nonnegative(),
  hearts: z.number().int().nonnegative(),
  heartsMax: z.number().int().positive(),
  streakDays: z.number().int().nonnegative(),
})

export const authSessionSchema = z.object({
  accessToken: z.string(),
  player: playerSchema,
})

/** Точка на сцене в долях от её размера: 0..1 по каждой оси. */
export const stagePointSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
})

export const mapNodeStatusSchema = z.enum(['locked', 'available', 'completed'])

export const mapNodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: mapNodeStatusSchema,
  /** Центр точки на экране карты. */
  position: stagePointSchema,
})

export const regionMapSchema = z.object({
  regionId: z.string(),
  progressPercent: z.number().min(0).max(100),
  nodes: z.array(mapNodeSchema),
  /** Порядок прохождения: пары идентификаторов соседних точек маршрута. */
  route: z.array(z.tuple([z.string(), z.string()])),
})

export const activityKindSchema = z.enum([
  'matching-pairs',
  'sarmak-awakening',
  'sarmak-flight',
  'reality-shards',
  'maze-chase',
  'match-up',
  'legend',
  'final-quiz',
])

export const activitySchema = z.object({
  id: z.string(),
  kind: activityKindSchema,
  title: z.string(),
  status: z.enum(['locked', 'available', 'completed']),
  /** Центр значка занятия на экране локации. */
  position: stagePointSchema,
})

export const locationSchema = z.object({
  id: z.string(),
  title: z.string(),
  activities: z.array(activitySchema),
})

export const wordSchema = z.object({
  text: z.string(),
  lang: languageSchema,
})

export const wordPairSchema = z.object({
  id: z.string(),
  /** Две стороны пары. Обычно слово и его перевод. */
  sides: z.tuple([wordSchema, wordSchema]),
})

export const partOfSpeechSchema = z.enum(['noun', 'verb', 'adjective', 'adverb', 'other'])

export const dictionaryExampleSchema = z.object({
  id: z.string(),
  /** Предложение на ингушском с изучаемым словом. */
  text: z.string(),
})

export const dictionaryEntrySchema = z.object({
  id: z.string(),
  /** Слово на ингушском. */
  word: z.string(),
  /** Перевод на русский. */
  translation: z.string(),
  partOfSpeech: partOfSpeechSchema,
  /** Тема слова: «еда», «семья» и так далее. */
  category: z.string(),
  isFavorite: z.boolean(),
  examples: z.array(dictionaryExampleSchema),
})

/**
 * Словарь игрока. В демо он приходит одним ответом. Для полного словаря
 * метод получит параметры поиска и постраничную выдачу, форма записи останется.
 */
export const dictionarySchema = z.object({
  entries: z.array(dictionaryEntrySchema),
})

export const matchingPairsRoundSchema = z.object({
  roundId: z.string(),
  activityId: z.string(),
  pairs: z.array(wordPairSchema).min(1),
  /** Число колонок игрового поля в макете для экрана 1440 px. */
  columns: z.number().int().positive(),
})

export const studyWordSchema = z.object({
  id: z.string(),
  /** Слово на ингушском. */
  native: z.string(),
  /** Перевод на русский. */
  translation: z.string(),
})

export const studySentenceSchema = z.object({
  id: z.string(),
  /** Предложение на ингушском. */
  text: z.string(),
})

/**
 * Раунд «Пробуждения саьрмака»: четыре этапа подряд. Идентификаторы слов
 * и предложений уникальны в пределах раунда.
 */
export const sarmakAwakeningRoundSchema = z.object({
  roundId: z.string(),
  activityId: z.string(),
  /** Слова, которые игрок слушает и произносит. Каждое будит своего саьрмака. */
  words: z.array(studyWordSchema).min(1).max(3),
  /** Предложения для прослушивания. */
  sentences: z.array(studySentenceSchema).min(1).max(3),
  /** Слово с примером употребления. */
  spotlight: z.object({ word: studyWordSchema, sentence: studySentenceSchema }),
  /** Пары для сопоставления слова и перевода. */
  pairs: z.array(wordPairSchema).min(1).max(6),
})

export const roundStatsSchema = z.object({
  durationMs: z.number().int().nonnegative(),
  moves: z.number().int().nonnegative(),
  mistakes: z.number().int().nonnegative(),
})

export const rewardsSchema = z.object({
  xp: z.number().int().nonnegative(),
  gems: z.number().int().nonnegative(),
  hearts: z.number().int().nonnegative(),
})

export const roundResultSchema = z.object({
  roundId: z.string(),
  stats: roundStatsSchema,
  rewards: rewardsSchema,
})

export type StagePoint = z.infer<typeof stagePointSchema>
export type Language = z.infer<typeof languageSchema>
export type Player = z.infer<typeof playerSchema>
export type AuthSession = z.infer<typeof authSessionSchema>
export type MapNode = z.infer<typeof mapNodeSchema>
export type MapNodeStatus = z.infer<typeof mapNodeStatusSchema>
export type RegionMap = z.infer<typeof regionMapSchema>
export type ActivityKind = z.infer<typeof activityKindSchema>
export type Activity = z.infer<typeof activitySchema>
export type GameLocation = z.infer<typeof locationSchema>
export type Word = z.infer<typeof wordSchema>
export type WordPair = z.infer<typeof wordPairSchema>
export type PartOfSpeech = z.infer<typeof partOfSpeechSchema>
export type DictionaryExample = z.infer<typeof dictionaryExampleSchema>
export type DictionaryEntry = z.infer<typeof dictionaryEntrySchema>
export type Dictionary = z.infer<typeof dictionarySchema>
export type MatchingPairsRound = z.infer<typeof matchingPairsRoundSchema>
export type StudyWord = z.infer<typeof studyWordSchema>
export type StudySentence = z.infer<typeof studySentenceSchema>
export type SarmakAwakeningRound = z.infer<typeof sarmakAwakeningRoundSchema>
export type RoundStats = z.infer<typeof roundStatsSchema>
export type Rewards = z.infer<typeof rewardsSchema>
export type RoundResult = z.infer<typeof roundResultSchema>
