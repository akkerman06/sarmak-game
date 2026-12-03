import type { SearchLanguage } from '../model/search'
import { CloseIcon, SearchIcon, SwapIcon } from './icons'
import styles from './SearchBar.module.css'

interface SearchBarProps {
  query: string
  language: SearchLanguage
  onQueryChange: (query: string) => void
  onLanguageChange: (language: SearchLanguage) => void
}

const PLACEHOLDER: Record<SearchLanguage, string> = {
  inh: 'Найти слово на ингушском',
  ru: 'Найти слово на русском',
}

const DIRECTION_LABEL: Record<SearchLanguage, string> = {
  inh: 'Поиск с ингушского на русский',
  ru: 'Поиск с русского на ингушский',
}

/** Строка поиска (972×57 в макете) с переключателем направления «инг ⇄ рус». */
export function SearchBar({ query, language, onQueryChange, onLanguageChange }: SearchBarProps) {
  return (
    <div className={styles.bar} role="search">
      <SearchIcon className={styles.icon} />
      <input
        className={styles.input}
        type="search"
        value={query}
        aria-label={PLACEHOLDER[language]}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      {/* Подсказка вынесена из placeholder, чтобы она сменялась с анимацией. */}
      {query ? null : (
        <span key={language} className={styles.placeholder} aria-hidden="true">
          {PLACEHOLDER[language]}
        </span>
      )}
      {query ? (
        <button
          type="button"
          className={styles.clear}
          aria-label="Очистить поиск"
          onClick={() => onQueryChange('')}
        >
          <CloseIcon />
        </button>
      ) : null}
      <button
        type="button"
        className={styles.direction}
        data-language={language}
        aria-label={`${DIRECTION_LABEL[language]}. Поменять направление`}
        onClick={() => onLanguageChange(language === 'inh' ? 'ru' : 'inh')}
      >
        <span className={styles.lang} data-code="inh">
          инг
        </span>
        <SwapIcon className={styles.swap} />
        <span className={styles.lang} data-code="ru">
          рус
        </span>
      </button>
    </div>
  )
}
