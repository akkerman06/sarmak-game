import type { CSSProperties } from 'react'
import type { DictionaryEntry } from '@/shared/api'
import { findMatch, type SearchLanguage } from '../model/search'
import { FavoriteButton } from './FavoriteButton'
import { SoundButton } from './SoundButton'
import styles from './WordList.module.css'

interface WordListProps {
  entries: readonly DictionaryEntry[]
  selectedId: string | null
  query: string
  language: SearchLanguage
  favoritesOnly: boolean
  /** Перевод скрыт для самопроверки и проявляется при наведении на строку. */
  translationHidden: boolean
  /** Слова, которые прямо сейчас уезжают из списка избранного. */
  leavingIds: ReadonlySet<string>
  onSelect: (entry: DictionaryEntry) => void
  onToggleFavorite: (entry: DictionaryEntry) => void
  onLeft: (entry: DictionaryEntry) => void
}

/** Дальше этого номера строки появляются без дополнительной задержки. */
const MAX_STAGGER = 12

/** Список слов (панель 741×672 в точке 170,307), строки по 68 px. */
export function WordList({
  entries,
  selectedId,
  query,
  language,
  favoritesOnly,
  translationHidden,
  leavingIds,
  onSelect,
  onToggleFavorite,
  onLeft,
}: WordListProps) {
  const selectedIndex = entries.findIndex((entry) => entry.id === selectedId)

  return (
    <section className={styles.panel} aria-label={favoritesOnly ? 'Избранные слова' : 'Все слова'}>
      <div className={styles.scroll}>
        {entries.length === 0 ? (
          <p className={styles.empty} role="status">
            <span className={styles.emptyTitle}>
              {query ? 'Такого слова пока нет' : 'В избранном пока пусто'}
            </span>
            {query
              ? 'Проверьте написание или поменяйте направление поиска.'
              : 'Отметьте слово звездой, и оно появится здесь.'}
          </p>
        ) : (
          // Ключ перезапускает каскад строк при смене вкладки или языка поиска.
          <ul key={`${favoritesOnly}-${language}`} className={styles.list}>
            <li
              className={styles.cursor}
              data-visible={selectedIndex >= 0 || undefined}
              style={{ '--row': Math.max(selectedIndex, 0) } as CSSProperties}
              aria-hidden="true"
            />
            {entries.map((entry, index) => {
              const leaving = leavingIds.has(entry.id)
              return (
                <li
                  key={entry.id}
                  className={styles.row}
                  data-selected={entry.id === selectedId || undefined}
                  data-leaving={leaving || undefined}
                  style={{ '--index': Math.min(index, MAX_STAGGER) } as CSSProperties}
                  onAnimationEnd={(event) => {
                    if (leaving && event.target === event.currentTarget) onLeft(entry)
                  }}
                >
                  <button
                    type="button"
                    className={styles.pick}
                    aria-label={`Открыть слово ${entry.word}`}
                    aria-current={entry.id === selectedId ? 'true' : undefined}
                    onClick={() => onSelect(entry)}
                  >
                    <span className={styles.word} lang="inh">
                      <Highlighted text={entry.word} query={language === 'inh' ? query : ''} />
                    </span>
                    <span
                      className={styles.translation}
                      data-hidden={translationHidden || undefined}
                    >
                      <Highlighted
                        text={entry.translation}
                        query={language === 'ru' ? query : ''}
                      />
                    </span>
                    <span className={styles.category}>{entry.category}</span>
                  </button>
                  <SoundButton subject={entry.word} className={styles.sound} />
                  <FavoriteButton
                    word={entry.word}
                    isFavorite={entry.isFavorite && !leaving}
                    className={styles.favorite}
                    onToggle={() => onToggleFavorite(entry)}
                  />
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

/** Текст с подсвеченным совпадением поискового запроса. */
function Highlighted({ text, query }: { text: string; query: string }) {
  const match = findMatch(text, query)
  if (!match) return text
  return (
    <>
      {text.slice(0, match.start)}
      <mark className={styles.match}>{text.slice(match.start, match.end)}</mark>
      {text.slice(match.end)}
    </>
  )
}
