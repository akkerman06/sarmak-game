import { ApiError, type ApiClient } from '../client'
import type { DictionaryEntry, Player, RoundResult, RoundStats } from '../schemas'
import {
  demoAwakening,
  demoDictionary,
  demoLocations,
  demoPlayer,
  demoRegionMap,
  demoWordPairs,
} from './fixtures'

export interface MockClientOptions {
  /** Искусственная задержка ответа, чтобы были видны состояния загрузки. */
  latencyMs?: number
  /**
   * Токен из хранилища сессии. Нужен, чтобы после перезагрузки страницы
   * мок считал игрока вошедшим, как это сделал бы настоящий backend.
   */
  getAccessToken?: () => string | null
}

const MIN_PASSWORD_LENGTH = 6
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Реализация ApiClient в памяти браузера.
 *
 * Ведёт себя как маленький backend: хранит профиль игрока и раунды,
 * проверяет входные данные, возвращает те же ошибки, что и HTTP-клиент.
 * Состояние живёт до перезагрузки страницы.
 */
export function createMockClient(options: MockClientOptions = {}): ApiClient {
  const { latencyMs = 250, getAccessToken } = options

  let player: Player = { ...demoPlayer }
  let authorized = false
  let roundCounter = 0
  const results = new Map<string, RoundResult & { claimed: boolean }>()
  const openRounds = new Set<string>()
  const dictionary: DictionaryEntry[] = structuredClone(demoDictionary)

  const respond = async <T>(produce: () => T): Promise<T> => {
    if (latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, latencyMs))
    return structuredClone(produce())
  }

  /** Закрывает раунд и назначает награды. В демо они одинаковы для всех игр. */
  const completeRound = (roundId: string, stats: RoundStats): RoundResult => {
    requireAuth()
    if (!openRounds.delete(roundId)) throw new ApiError('not_found', 'Раунд не найден', 404)
    const result = { roundId, stats, rewards: { xp: 200, gems: 3, hearts: 1 }, claimed: false }
    results.set(roundId, result)
    return { roundId, stats, rewards: result.rewards }
  }

  const requireAuth = () => {
    const hasSession = authorized || Boolean(getAccessToken?.())
    if (!hasSession) throw new ApiError('unauthorized', 'Нужно войти в аккаунт', 401)
  }

  return {
    login: ({ email, password }) =>
      respond(() => {
        if (!EMAIL_PATTERN.test(email) || password.length < MIN_PASSWORD_LENGTH) {
          throw new ApiError('invalid_credentials', 'Неверная почта или пароль', 401)
        }
        authorized = true
        return { accessToken: 'mock-access-token', player }
      }),

    logout: () =>
      respond(() => {
        authorized = false
      }),

    getMe: () =>
      respond(() => {
        requireAuth()
        return player
      }),

    getRegionMap: () =>
      respond(() => {
        requireAuth()
        return demoRegionMap
      }),

    getLocation: (locationId) =>
      respond(() => {
        requireAuth()
        const location = demoLocations[locationId]
        if (!location) throw new ApiError('not_found', 'Локация не найдена', 404)
        return location
      }),

    startMatchingPairs: (activityId) =>
      respond(() => {
        requireAuth()
        roundCounter += 1
        const roundId = `round-${roundCounter}`
        openRounds.add(roundId)
        return { roundId, activityId, pairs: demoWordPairs, columns: 6 }
      }),

    completeMatchingPairs: (roundId, stats) => respond(() => completeRound(roundId, stats)),

    startSarmakAwakening: (activityId) =>
      respond(() => {
        requireAuth()
        roundCounter += 1
        const roundId = `round-${roundCounter}`
        openRounds.add(roundId)
        return { roundId, activityId, ...demoAwakening }
      }),

    completeSarmakAwakening: (roundId, stats) => respond(() => completeRound(roundId, stats)),

    claimRoundRewards: (roundId) =>
      respond(() => {
        requireAuth()
        const result = results.get(roundId)
        if (!result) throw new ApiError('not_found', 'Раунд не найден', 404)
        if (!result.claimed) {
          result.claimed = true
          player = applyRewards(player, result.rewards)
        }
        return player
      }),

    getDictionary: () =>
      respond(() => {
        requireAuth()
        return { entries: dictionary }
      }),

    setWordFavorite: (entryId, isFavorite) =>
      respond(() => {
        requireAuth()
        const entry = dictionary.find((candidate) => candidate.id === entryId)
        if (!entry) throw new ApiError('not_found', 'Слово не найдено', 404)
        entry.isFavorite = isFavorite
        return entry
      }),
  }
}

function applyRewards(player: Player, rewards: RoundResult['rewards']): Player {
  let { level, xp, xpToNextLevel } = player
  xp += rewards.xp
  while (xp >= xpToNextLevel) {
    xp -= xpToNextLevel
    level += 1
  }
  return {
    ...player,
    level,
    xp,
    xpToNextLevel,
    gems: player.gems + rewards.gems,
    hearts: Math.min(player.heartsMax, player.hearts + rewards.hearts),
  }
}
