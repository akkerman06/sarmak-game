import { useMemo, type CSSProperties } from 'react'
import { ProgressBar } from '@/entities/round'
import type { SarmakAwakeningRound } from '@/shared/api'
import { shuffle } from '@/shared/lib'
import { Button } from '@/shared/ui'
import type { AwakeningAction, AwakeningState } from '../model/engine'
import { ActionButton } from './ActionButton'
import { Dragon } from './Dragon'
import type { DragonKind } from './dragons'
import styles from './stages.module.css'
import { StudyCard } from './StudyCard'

interface StageProps {
  round: SarmakAwakeningRound
  state: AwakeningState
  dispatch: (action: AwakeningAction) => void
}

/** Саьрмаки карточек слева направо, как в макете. */
const CARD_DRAGONS: readonly DragonKind[] = ['dark', 'green', 'brown']
const CARD_X = [45, 512, 968] as const
/** Крайние саьрмаки дышат пламенем к середине экрана, средний вверх. */
const CARD_BREATH = ['right', 'up', 'left'] as const

/** Подсказка под заголовком: что нужно сделать на этапе. */
function Hint({ children }: { children: string }) {
  return (
    <p key={children} className={styles.hint}>
      {children}
    </p>
  )
}

/** Этап «слова» (шаги 2–5 макета): три карточки, у каждой свой саьрмак. */
export function WordsStage({ round, state, dispatch }: StageProps) {
  return (
    <>
      <Hint>Послушай слово и произнеси его, чтобы разбудить саьрмака</Hint>
      {round.words.map((word, index) => (
        <StudyCard
          key={word.id}
          word={word}
          dragon={CARD_DRAGONS[index % CARD_DRAGONS.length] ?? 'dark'}
          lead="translation"
          breath={CARD_BREATH[index % CARD_BREATH.length]}
          heard={state.heard.includes(word.id)}
          spoken={state.spoken.includes(word.id)}
          x={CARD_X[index] ?? 45}
          y={541}
          index={index}
          onListen={() => dispatch({ type: 'listen', id: word.id })}
          onSpeak={() => dispatch({ type: 'speak', id: word.id })}
        />
      ))}
    </>
  )
}

/** Предложение с пунктиром под каждым словом, как в макете. */
function Sentence({ text }: { text: string }) {
  return (
    <p className={styles.sentence} lang="inh">
      {text.split(/(\s+)/).map((token, index) =>
        token.trim() ? (
          <span key={index} className={styles.term}>
            {token}
          </span>
        ) : (
          token
        ),
      )}
    </p>
  )
}

/** Этап «предложения» (шаг 6): три предложения, зелёный саьрмак спит в углу. */
export function SentencesStage({ round, state, dispatch }: StageProps) {
  const heardCount = round.sentences.filter((sentence) => state.heard.includes(sentence.id)).length

  return (
    <>
      <Hint>Саьрмак слушает вместе с тобой. Послушай все предложения</Hint>
      {round.sentences.map((sentence, index) => (
        <section
          key={sentence.id}
          className={styles.panel}
          data-done={state.heard.includes(sentence.id) || undefined}
          style={
            {
              left: 175,
              top: 247 + index * 222,
              width: 1098,
              height: 194,
              '--index': index,
            } as CSSProperties
          }
        >
          <Sentence text={sentence.text} />
          <ActionButton
            action="listen"
            subject={sentence.text}
            done={state.heard.includes(sentence.id)}
            x={1007}
            y={29}
            onDone={() => dispatch({ type: 'listen', id: sentence.id })}
          />
        </section>
      ))}
      <Dragon
        kind="green"
        mood="awake"
        x={1162}
        y={918}
        awakeScale={0.5}
        awakeShift={[0, 28]}
        breath="left"
        cheers={heardCount}
        celebrations={Number(heardCount === round.sentences.length)}
        name="Зелёный саьрмак"
      />
    </>
  )
}

/** Этап «слово с примером» (шаг 7): карточка дня недели и предложение с ним. */
export function SpotlightStage({ round, state, dispatch }: StageProps) {
  const { word, sentence } = round.spotlight

  return (
    <>
      <Hint>Послушай и произнеси слово, потом послушай его в предложении</Hint>
      <StudyCard
        word={word}
        dragon="dark"
        lead="native"
        breath="right"
        heard={state.heard.includes(word.id)}
        spoken={state.spoken.includes(word.id)}
        x={111}
        y={493}
        index={0}
        onListen={() => dispatch({ type: 'listen', id: word.id })}
        onSpeak={() => dispatch({ type: 'speak', id: word.id })}
      />
      <section
        className={styles.panel}
        data-done={state.heard.includes(sentence.id) || undefined}
        style={{ left: 619, top: 359, width: 779, height: 288, '--index': 1 } as CSSProperties}
      >
        <div className={styles.quote}>
          <Sentence text={sentence.text} />
        </div>
        <ActionButton
          action="listen"
          subject={sentence.text}
          done={state.heard.includes(sentence.id)}
          x={688}
          y={30}
          onDone={() => dispatch({ type: 'listen', id: sentence.id })}
        />
      </section>
    </>
  )
}

const ROW_Y = [225, 331, 437, 544, 650, 757] as const

/** Этап «пары» (шаги 8–13): слова слева, переводы справа, саьрмак ждёт в углу. */
export function PairsStage({ round, state, dispatch }: StageProps) {
  // Переводы перемешаны, иначе пары стояли бы друг напротив друга.
  const translations = useMemo(() => shuffle(round.pairs), [round.pairs])
  const allMatched = state.matchedPairIds.length === round.pairs.length

  const plate = (
    side: 'native' | 'translation',
    pairId: string,
    text: string,
    lang: string,
    row: number,
  ) => {
    const matched = state.matchedPairIds.includes(pairId)
    const selected = state.selection[side] === pairId
    return (
      <button
        key={`${side}-${pairId}`}
        type="button"
        className={styles.plate}
        style={
          {
            left: side === 'native' ? 252 : 764,
            top: (ROW_Y[row] ?? 225) - (side === 'native' ? 0 : 2),
            '--index': row * 2 + (side === 'native' ? 0 : 1),
          } as CSSProperties
        }
        data-state={
          matched ? 'matched' : selected ? (state.mismatch ? 'wrong' : 'selected') : 'idle'
        }
        aria-pressed={selected}
        disabled={matched}
        lang={lang}
        onClick={() => dispatch({ type: 'pick', side, pairId })}
      >
        {text}
      </button>
    )
  }

  return (
    <>
      <ProgressBar
        value={state.matchedPairIds.length}
        max={round.pairs.length}
        label="Найдено пар"
        x={178}
        y={108}
      />
      <div className={styles.board} aria-label="Слова и переводы" role="group">
        {round.pairs.map((pair, row) => {
          const native = pair.sides.find((side) => side.lang === 'inh') ?? pair.sides[1]
          return plate('native', pair.id, native.text, native.lang, row)
        })}
        {translations.map((pair, row) => {
          const translation = pair.sides.find((side) => side.lang === 'ru') ?? pair.sides[0]
          return plate('translation', pair.id, translation.text, translation.lang, row)
        })}
      </div>
      {allMatched ? (
        <div className={styles.submit}>
          <Button size="large" onClick={() => dispatch({ type: 'submit' })}>
            Отправить ответы
          </Button>
        </div>
      ) : null}
      <Dragon
        kind="brown"
        mood={allMatched ? 'awake' : 'peeking'}
        x={1218}
        y={884}
        awakeScale={0.6}
        awakeShift={[90, 64]}
        breath="left"
        cheers={state.matchedPairIds.length}
        refusals={state.mistakes}
        celebrations={Number(allMatched)}
        name="Бурый саьрмак"
      />
    </>
  )
}
