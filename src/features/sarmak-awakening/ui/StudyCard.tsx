import { useState, type CSSProperties } from 'react'
import type { StudyWord } from '@/shared/api'
import starFilledImage from '@/shared/assets/games/sarmak-awakening/star-filled@2x.png'
import starOutlineImage from '@/shared/assets/games/sarmak-awakening/star-outline@2x.png'
import { ActionButton } from './ActionButton'
import { Dragon } from './Dragon'
import type { DragonKind } from './dragons'
import styles from './StudyCard.module.css'

interface StudyCardProps {
  word: StudyWord
  dragon: DragonKind
  /** Какая строка стоит первой: в макете у месяцев перевод, у дня недели слово. */
  lead: 'translation' | 'native'
  /** Куда саьрмак карточки выдыхает пламя. */
  breath?: 'left' | 'right' | 'up'
  heard: boolean
  spoken: boolean
  x: number
  y: number
  /** Порядковый номер карточки, по нему сдвигается появление. */
  index: number
  onListen: () => void
  onSpeak: () => void
}

/**
 * Карточка слова (418×386 в макете): саьрмак наверху, кнопки «послушать»
 * и «произнести», звезда избранного и слово с переводом.
 */
export function StudyCard({
  word,
  dragon,
  lead,
  breath,
  heard,
  spoken,
  x,
  y,
  index,
  onListen,
  onSpeak,
}: StudyCardProps) {
  // Избранное в демо живёт на экране: в контракте игры этого поля пока нет.
  const [favorite, setFavorite] = useState(false)
  const subject = `${word.translation}, ${word.native}`
  const lines =
    lead === 'translation'
      ? [
          { text: word.translation, lang: 'ru' },
          { text: word.native, lang: 'inh' },
        ]
      : [
          { text: word.native, lang: 'inh' },
          { text: word.translation, lang: 'ru' },
        ]

  return (
    <article
      className={styles.card}
      style={{ left: x, top: y, '--index': index } as CSSProperties}
      data-awake={(heard && spoken) || undefined}
      aria-label={subject}
    >
      <div className={styles.panel} />
      <Dragon
        kind={dragon}
        mood={heard && spoken ? 'awake' : heard || spoken ? 'peeking' : 'asleep'}
        x={205}
        y={0}
        breath={breath}
        cheers={Number(heard) + Number(spoken)}
        name={`Саьрмак слова «${word.translation}»`}
      />
      <span className={styles.rule} style={{ left: 22, width: 98 }} />
      <span className={styles.rule} style={{ left: 204, width: 23 }} />
      <span className={styles.rule} style={{ left: 309, width: 98 }} />
      <ActionButton
        action="listen"
        subject={subject}
        done={heard}
        x={135}
        y={121}
        onDone={onListen}
      />
      <ActionButton
        action="speak"
        subject={subject}
        done={spoken}
        x={235}
        y={121}
        onDone={onSpeak}
      />
      <button
        type="button"
        className={styles.star}
        aria-pressed={favorite}
        aria-label={`${subject}: в избранном`}
        onClick={() => setFavorite((current) => !current)}
      >
        <img key={String(favorite)} src={favorite ? starFilledImage : starOutlineImage} alt="" />
      </button>
      <p className={styles.word}>
        {lines.map((line) => (
          <span key={line.lang} lang={line.lang}>
            {line.text}
          </span>
        ))}
      </p>
    </article>
  )
}
