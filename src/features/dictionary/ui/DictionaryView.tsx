import { useDeferredValue, useMemo, useState } from 'react'
import type { DictionaryEntry } from '@/shared/api'
import { prefersReducedMotion } from '@/shared/lib'
import { filterEntries, type SearchLanguage } from '../model/search'
import { ModeTabs } from './ModeTabs'
import { SearchBar } from './SearchBar'
import { WordCard } from './WordCard'
import { WordList } from './WordList'

/** Сколько слов той же темы помещается на карточке. */
const MAX_RELATED = 7

interface DictionaryViewProps {
  entries: readonly DictionaryEntry[]
  onToggleFavorite: (entry: DictionaryEntry) => void
}

/**
 * Экран словаря: поиск, вкладки, список слов и карточка выбранного слова.
 * Состояние экрана (запрос, вкладка, выбор) живёт здесь, данные приходят снаружи.
 */
export function DictionaryView({ entries, onToggleFavorite }: DictionaryViewProps) {
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState<SearchLanguage>('inh')
  const [favoritesOnly, setFavoritesOnly] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [translationHidden, setTranslationHidden] = useState(false)
  const [leavingIds, setLeavingIds] = useState<ReadonlySet<string>>(() => new Set())

  // Список пересчитывается с низким приоритетом, чтобы набор текста не тормозил.
  const deferredQuery = useDeferredValue(query)
  const visible = useMemo(
    () => filterEntries(entries, { query: deferredQuery, language, favoritesOnly }),
    [entries, deferredQuery, language, favoritesOnly],
  )

  // Пока игрок не выбрал слово сам, карточка показывает первое слово списка.
  const selected = entries.find((entry) => entry.id === selectedId) ?? visible[0] ?? null

  const related = useMemo(
    () =>
      selected
        ? entries
            .filter((entry) => entry.category === selected.category && entry.id !== selected.id)
            .slice(0, MAX_RELATED)
        : [],
    [entries, selected],
  )

  const stopLeaving = (entryId: string) =>
    setLeavingIds((current) => {
      const next = new Set(current)
      next.delete(entryId)
      return next
    })

  const toggleFavorite = (entry: DictionaryEntry) => {
    if (leavingIds.has(entry.id)) return
    // На вкладке «Избранное» строка сначала уезжает из списка,
    // и только потом слово теряет отметку.
    const leavesList =
      favoritesOnly && entry.isFavorite && visible.includes(entry) && !prefersReducedMotion()
    if (leavesList) {
      setLeavingIds((current) => new Set(current).add(entry.id))
    } else {
      onToggleFavorite(entry)
    }
  }

  return (
    <>
      <SearchBar
        query={query}
        language={language}
        onQueryChange={setQuery}
        onLanguageChange={setLanguage}
      />
      <ModeTabs favoritesOnly={favoritesOnly} onFavoritesOnlyChange={setFavoritesOnly} />
      <WordList
        entries={visible}
        selectedId={selected?.id ?? null}
        query={deferredQuery}
        language={language}
        favoritesOnly={favoritesOnly}
        translationHidden={translationHidden}
        leavingIds={leavingIds}
        onSelect={(entry) => setSelectedId(entry.id)}
        onToggleFavorite={toggleFavorite}
        onLeft={(entry) => {
          stopLeaving(entry.id)
          onToggleFavorite(entry)
        }}
      />
      <WordCard
        entry={selected}
        related={related}
        isFavorite={Boolean(selected?.isFavorite) && !leavingIds.has(selected?.id ?? '')}
        translationHidden={translationHidden}
        onTranslationHiddenChange={setTranslationHidden}
        onToggleFavorite={toggleFavorite}
        onSelect={(entry) => setSelectedId(entry.id)}
      />
    </>
  )
}
