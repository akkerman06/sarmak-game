import type {
  AuthSession,
  Dictionary,
  DictionaryEntry,
  GameLocation,
  MatchingPairsRound,
  Player,
  RegionMap,
  RoundResult,
  RoundStats,
  SarmakAwakeningRound,
} from './schemas'

export interface LoginCredentials {
  email: string
  password: string
}

/**
 * Единственная точка, через которую интерфейс получает данные.
 *
 * У интерфейса две реализации: мок (src/shared/api/mock) и HTTP
 * (src/shared/api/http). Экраны и хуки знают только этот интерфейс,
 * поэтому переход на реальный backend не требует правок в UI.
 */
export interface ApiClient {
  login(credentials: LoginCredentials): Promise<AuthSession>
  logout(): Promise<void>
  getMe(): Promise<Player>

  getRegionMap(): Promise<RegionMap>
  getLocation(locationId: string): Promise<GameLocation>

  startMatchingPairs(activityId: string): Promise<MatchingPairsRound>
  /** Отправляет итог раунда. Награды считает backend. */
  completeMatchingPairs(roundId: string, stats: RoundStats): Promise<RoundResult>
  startSarmakAwakening(activityId: string): Promise<SarmakAwakeningRound>
  /** Отправляет итог «Пробуждения саьрмака». Ходы и ошибки считаются по этапу с парами. */
  completeSarmakAwakening(roundId: string, stats: RoundStats): Promise<RoundResult>

  /** Зачисляет награды раунда игроку и возвращает обновлённый профиль. */
  claimRoundRewards(roundId: string): Promise<Player>

  getDictionary(): Promise<Dictionary>
  /** Добавляет слово в избранное или убирает из него. Возвращает обновлённую запись. */
  setWordFavorite(entryId: string, isFavorite: boolean): Promise<DictionaryEntry>
}

export type ApiErrorCode =
  'invalid_credentials' | 'unauthorized' | 'not_found' | 'validation' | 'network' | 'unknown'

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly status: number | undefined

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
