import type { DictionaryEntry } from '@/shared/api'

/** Язык, на котором игрок набирает запрос. */
export type SearchLanguage = 'inh' | 'ru'

export interface DictionaryFilter {
  query: string
  language: SearchLanguage
  favoritesOnly: boolean
}

export interface MatchRange {
  start: number
  end: number
}

const STRESS_MARK = '́'
const PALOCHKA = 'ӏ'
/** Палочку набирают по-разному: «Ӏ», латинскими I и l, единицей, чертой. */
const PALOCHKA_LOOKALIKES = new Set(['ӏ', 'i', 'l', '1', '|', '!'])

function normalizeChar(char: string): string {
  if (char === STRESS_MARK) return ''
  const lower = char.toLowerCase()
  if (PALOCHKA_LOOKALIKES.has(lower)) return PALOCHKA
  return lower === 'ё' ? 'е' : lower
}

/** Приводит текст к виду для сравнения: без регистра, ударений и вариантов палочки. */
export function normalizeForSearch(text: string): string {
  return Array.from(text.trim(), normalizeChar).join('')
}

/**
 * Ищет запрос в тексте и возвращает границы совпадения в исходной строке,
 * чтобы его можно было подсветить. Знаки ударения внутри совпадения входят в него.
 */
export function findMatch(text: string, query: string): MatchRange | null {
  const needle = normalizeForSearch(query)
  if (!needle) return null

  let haystack = ''
  const sourceIndex: number[] = []
  for (let index = 0; index < text.length; index += 1) {
    const normalized = normalizeChar(text.charAt(index))
    if (!normalized) continue
    haystack += normalized
    sourceIndex.push(index)
  }

  const at = haystack.indexOf(needle)
  if (at < 0) return null
  const start = sourceIndex[at] ?? 0
  const last = sourceIndex[at + needle.length - 1] ?? start
  let end = last + 1
  while (text.charAt(end) === STRESS_MARK) end += 1
  return { start, end }
}

/** Поле записи, по которому идёт поиск на выбранном языке. */
export const searchField = (entry: DictionaryEntry, language: SearchLanguage) =>
  language === 'inh' ? entry.word : entry.translation

/**
 * Отбирает слова по вкладке и запросу. Слова, которые начинаются с запроса,
 * идут первыми, внутри групп сохраняется порядок словаря.
 */
export function filterEntries(
  entries: readonly DictionaryEntry[],
  { query, language, favoritesOnly }: DictionaryFilter,
): DictionaryEntry[] {
  const pool = favoritesOnly ? entries.filter((entry) => entry.isFavorite) : [...entries]
  if (!normalizeForSearch(query)) return pool

  const prefix: DictionaryEntry[] = []
  const inside: DictionaryEntry[] = []
  for (const entry of pool) {
    const match = findMatch(searchField(entry, language), query)
    if (!match) continue
    if (match.start === 0) prefix.push(entry)
    else inside.push(entry)
  }
  return [...prefix, ...inside]
}
