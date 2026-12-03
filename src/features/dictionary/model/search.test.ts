import { describe, expect, it } from 'vitest'
import type { DictionaryEntry } from '@/shared/api'
import { filterEntries, findMatch, normalizeForSearch } from './search'

const word = (
  id: string,
  text: string,
  translation: string,
  isFavorite = false,
): DictionaryEntry => ({
  id,
  word: text,
  translation,
  partOfSpeech: 'noun',
  category: 'еда',
  isFavorite,
  examples: [],
})

const entries = [
  word('maqkh', 'Маькх', 'Хлеб', true),
  word('toa', 'ТӀоа', 'Сметана', true),
  word('nakhcha', 'Нахча', 'Сыр'),
  word('malkh', 'Малх', 'Солнце'),
]

const ids = (list: DictionaryEntry[]) => list.map((entry) => entry.id)

describe('поиск по словарю', () => {
  it('не различает регистр и варианты набора палочки', () => {
    expect(normalizeForSearch(' ТӀоа ')).toBe(normalizeForSearch('т1оа'))
    expect(normalizeForSearch('ТIоа')).toBe(normalizeForSearch('тlоа'))
  })

  it('пропускает знаки ударения при сравнении', () => {
    expect(findMatch('Кхерза́ фуаш', 'кхерза фу')).toEqual({ start: 0, end: 10 })
  })

  it('возвращает границы совпадения в исходной строке', () => {
    expect(findMatch('Сметана', 'ТАН')).toEqual({ start: 3, end: 6 })
    expect(findMatch('Сметана', 'хлеб')).toBeNull()
    expect(findMatch('Сметана', '   ')).toBeNull()
  })

  it('без запроса отдаёт все слова или только избранные', () => {
    expect(
      ids(filterEntries(entries, { query: '', language: 'inh', favoritesOnly: false })),
    ).toEqual(['maqkh', 'toa', 'nakhcha', 'malkh'])
    expect(
      ids(filterEntries(entries, { query: '', language: 'inh', favoritesOnly: true })),
    ).toEqual(['maqkh', 'toa'])
  })

  it('ищет по ингушскому слову или по переводу', () => {
    expect(
      ids(filterEntries(entries, { query: 'т1', language: 'inh', favoritesOnly: false })),
    ).toEqual(['toa'])
    expect(
      ids(filterEntries(entries, { query: 'сы', language: 'ru', favoritesOnly: false })),
    ).toEqual(['nakhcha'])
    expect(filterEntries(entries, { query: 'сыр', language: 'inh', favoritesOnly: false })).toEqual(
      [],
    )
  })

  it('ставит первыми слова, которые начинаются с запроса', () => {
    expect(
      ids(filterEntries(entries, { query: 'а', language: 'inh', favoritesOnly: false })),
    ).toEqual(['maqkh', 'toa', 'nakhcha', 'malkh'])
    expect(
      ids(filterEntries(entries, { query: 'ма', language: 'inh', favoritesOnly: false })),
    ).toEqual(['maqkh', 'malkh'])
    expect(
      ids(filterEntries(entries, { query: 'х', language: 'inh', favoritesOnly: false })),
    ).toEqual(['maqkh', 'nakhcha', 'malkh'])
  })
})
