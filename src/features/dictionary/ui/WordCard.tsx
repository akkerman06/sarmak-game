import { useState, type CSSProperties } from 'react'
import type { DictionaryEntry, PartOfSpeech } from '@/shared/api'
import { normalizeForSearch } from '../model/search'
import { FavoriteButton } from './FavoriteButton'
import { TranslateIcon } from './icons'
import { SoundButton } from './SoundButton'
import styles from './WordCard.module.css'

interface WordCardProps {
  entry: DictionaryEntry | null
  /** Другие слова той же темы, по ним можно перейти прямо с карточки. */
  related: readonly DictionaryEntry[]
  isFavorite: boolean
  translationHidden: boolean
  onTranslationHiddenChange: (hidden: boolean) => void
  onToggleFavorite: (entry: DictionaryEntry) => void
  onSelect: (entry: DictionaryEntry) => void
}

const PART_OF_SPEECH: Record<PartOfSpeech, string> = {
  noun: 'сущ.',
  verb: 'гл.',
  adjective: 'прил.',
  adverb: 'нар.',
  other: 'др.',
}

/** Карточка слова на бумажном листе (492×682 в точке 918,301). */
export function WordCard({
  entry,
  related,
  isFavorite,
  translationHidden,
  onTranslationHiddenChange,
  onToggleFavorite,
  onSelect,
}: WordCardProps) {
  // Счётчик смен слова: каждая смена перелистывает страницу и заново
  // проявляет содержимое. Первое появление карточки обходится без перелистывания.
  const [shownId, setShownId] = useState(entry?.id ?? null)
  const [turns, setTurns] = useState(0)
  if ((entry?.id ?? null) !== shownId) {
    setShownId(entry?.id ?? null)
    setTurns((count) => count + 1)
  }

  return (
    <article className={styles.card} aria-label={entry ? `Слово ${entry.word}` : 'Карточка слова'}>
      <div className={styles.paper}>
        {entry ? (
          <div key={`content-${turns}`} className={styles.content}>
            <h2 className={styles.word} lang="inh" style={line(0)}>
              {entry.word}
            </h2>
            <SoundButton subject={entry.word} className={styles.sound} />
            <button
              type="button"
              className={styles.translate}
              aria-pressed={translationHidden}
              aria-label="Скрыть перевод для самопроверки"
              onClick={() => onTranslationHiddenChange(!translationHidden)}
            >
              <TranslateIcon />
            </button>
            <FavoriteButton
              word={entry.word}
              isFavorite={isFavorite}
              tone="paper"
              className={styles.favorite}
              onToggle={() => onToggleFavorite(entry)}
            />

            <hr className={styles.rule} style={{ top: 93, ...line(1) }} />
            <span className={styles.chip} style={line(2)}>
              {PART_OF_SPEECH[entry.partOfSpeech]}
            </span>
            <button
              type="button"
              className={styles.translation}
              data-hidden={translationHidden || undefined}
              style={line(2)}
              aria-label={translationHidden ? 'Показать перевод' : `Перевод: ${entry.translation}`}
              onClick={() => onTranslationHiddenChange(false)}
            >
              {entry.translation}
            </button>
            <hr className={styles.rule} style={{ top: 175, ...line(3) }} />

            <h3 className={styles.heading} style={line(4)}>
              Примеры
            </h3>
            {entry.examples.length > 0 ? (
              <ul className={styles.examples}>
                {entry.examples.map((example, index) => (
                  <li key={example.id} className={styles.example} style={line(5 + index)}>
                    <SoundButton subject={example.text} className={styles.exampleSound} />
                    <p lang="inh">
                      <ExampleText text={example.text} headword={entry.word} />
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.noExamples} style={line(5)}>
                Примеры к этому слову появятся вместе с материалами словаря.
              </p>
            )}
            {/* Лист с двумя примерами занят целиком, тема помещается на остальных. */}
            {entry.examples.length < 2 && related.length > 0 ? (
              <section
                className={styles.related}
                data-below-example={entry.examples.length > 0 || undefined}
                style={line(6)}
              >
                <h3 className={styles.relatedHeading}>Ещё из темы «{entry.category}»</h3>
                <ul className={styles.relatedList}>
                  {related.map((other, index) => (
                    <li key={other.id} style={{ '--chip': index } as CSSProperties}>
                      <button
                        type="button"
                        className={styles.relatedWord}
                        lang="inh"
                        aria-label={`Перейти к слову ${other.word}`}
                        onClick={() => onSelect(other)}
                      >
                        {other.word}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : (
          <p className={styles.placeholder}>
            Выберите слово в списке, и здесь откроется его карточка.
          </p>
        )}
        {/* Ключи листа и содержимого разные: соседи с одинаковым ключом задваиваются. */}
        {turns > 0 ? (
          <div key={`leaf-${turns}`} className={styles.leaf} aria-hidden="true" />
        ) : null}
      </div>
    </article>
  )
}

/** Порядок появления строки на листе. */
const line = (order: number) => ({ '--line': order }) as CSSProperties

/**
 * Предложение-пример: каждое слово подчёркнуто пунктиром, как в макете,
 * а формы изучаемого слова выделены.
 */
function ExampleText({ text, headword }: { text: string; headword: string }) {
  const stem = normalizeForSearch(headword)
  return text.split(/(\s+)/).map((token, index) => {
    if (!token.trim()) return token
    const bare = token.replace(/[.,!?;:«»"()]/g, '')
    const isHeadword = normalizeForSearch(bare).startsWith(stem)
    return (
      <span key={index} className={styles.term} data-headword={isHeadword || undefined}>
        {token}
      </span>
    )
  })
}
