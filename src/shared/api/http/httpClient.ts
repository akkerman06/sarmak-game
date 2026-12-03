import type { z } from 'zod'
import { ApiError, type ApiClient, type ApiErrorCode } from '../client'
import {
  authSessionSchema,
  dictionaryEntrySchema,
  dictionarySchema,
  locationSchema,
  matchingPairsRoundSchema,
  playerSchema,
  regionMapSchema,
  roundResultSchema,
  sarmakAwakeningRoundSchema,
} from '../schemas'

export interface HttpClientOptions {
  baseUrl: string
  /** Возвращает текущий токен доступа или null, если игрок не вошёл. */
  getAccessToken: () => string | null
  /** Вызывается при ответе 401, чтобы приложение сбросило сессию. */
  onUnauthorized?: () => void
  fetchImpl?: typeof fetch
}

type HttpMethod = 'GET' | 'POST' | 'PUT'

const STATUS_TO_CODE: Record<number, ApiErrorCode> = {
  400: 'validation',
  401: 'unauthorized',
  404: 'not_found',
  422: 'validation',
}

/**
 * Реализация ApiClient поверх REST.
 *
 * Пути ниже отражают предполагаемый контракт. Когда backend появится,
 * сверять и править нужно только этот файл и schemas.ts.
 */
export function createHttpClient(options: HttpClientOptions): ApiClient {
  const { baseUrl, getAccessToken, onUnauthorized, fetchImpl = fetch } = options

  async function call(method: HttpMethod, path: string, body?: unknown): Promise<Response> {
    const token = getAccessToken()
    let response: Response

    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ApiError('network', 'Нет соединения с сервером')
    }

    if (!response.ok) {
      if (response.status === 401) onUnauthorized?.()
      const code = STATUS_TO_CODE[response.status] ?? 'unknown'
      throw new ApiError(code, await readErrorMessage(response), response.status)
    }
    return response
  }

  /** Запрос с телом ответа. Ответ проверяется схемой контракта. */
  async function request<Schema extends z.ZodType>(
    method: HttpMethod,
    path: string,
    schema: Schema,
    body?: unknown,
  ): Promise<z.infer<Schema>> {
    const response = await call(method, path, body)
    const parsed = schema.safeParse(await response.json())
    if (!parsed.success) {
      throw new ApiError('validation', `Ответ ${method} ${path} не соответствует контракту`)
    }
    return parsed.data
  }

  /** Запрос, от которого нужен только факт успеха. */
  async function send(method: 'POST', path: string, body?: unknown): Promise<void> {
    await call(method, path, body)
  }

  return {
    login: (credentials) => request('POST', '/auth/login', authSessionSchema, credentials),
    logout: () => send('POST', '/auth/logout'),
    getMe: () => request('GET', '/players/me', playerSchema),

    getRegionMap: () => request('GET', '/map', regionMapSchema),
    getLocation: (locationId) =>
      request('GET', `/locations/${encodeURIComponent(locationId)}`, locationSchema),

    startMatchingPairs: (activityId) =>
      request('POST', '/games/matching-pairs/rounds', matchingPairsRoundSchema, { activityId }),
    completeMatchingPairs: (roundId, stats) =>
      request(
        'POST',
        `/games/matching-pairs/rounds/${encodeURIComponent(roundId)}/complete`,
        roundResultSchema,
        stats,
      ),
    startSarmakAwakening: (activityId) =>
      request('POST', '/games/sarmak-awakening/rounds', sarmakAwakeningRoundSchema, { activityId }),
    completeSarmakAwakening: (roundId, stats) =>
      request(
        'POST',
        `/games/sarmak-awakening/rounds/${encodeURIComponent(roundId)}/complete`,
        roundResultSchema,
        stats,
      ),

    claimRoundRewards: (roundId) =>
      request('POST', `/rounds/${encodeURIComponent(roundId)}/claim`, playerSchema),

    getDictionary: () => request('GET', '/dictionary', dictionarySchema),
    setWordFavorite: (entryId, isFavorite) =>
      request('PUT', `/dictionary/${encodeURIComponent(entryId)}/favorite`, dictionaryEntrySchema, {
        isFavorite,
      }),
  }
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json()
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const { message } = data as { message: unknown }
      if (typeof message === 'string') return message
    }
  } catch {
    // Тело ответа пустое или не JSON, используем общий текст ниже.
  }
  return `Ошибка сервера (${response.status})`
}
