import { useState } from 'react'
import type { RoundResult, WordPair } from '@/shared/api'
import { formatDuration } from '@/shared/lib'
import { Button } from '@/shared/ui'
import styles from './ResultPanel.module.css'

interface ResultPanelProps {
  result: RoundResult
  pairs: readonly WordPair[]
  claimed: boolean
  claiming: boolean
  onClaim: () => void
  onRestart: () => void
  onNext: () => void
}

/** Итог раунда: время, награды, ответы и действия после игры. */
export function ResultPanel({
  result,
  pairs,
  claimed,
  claiming,
  onClaim,
  onRestart,
  onNext,
}: ResultPanelProps) {
  const [answersShown, setAnswersShown] = useState(false)
  const { rewards, stats } = result

  return (
    <section className={styles.panel} aria-labelledby="result-title">
      <h2 id="result-title" className={styles.title}>
        Игра завершена
      </h2>

      <p className={styles.time}>
        Время <strong>{formatDuration(stats.durationMs)}</strong>
      </p>

      <Button
        variant="ghost"
        aria-expanded={answersShown}
        onClick={() => setAnswersShown((shown) => !shown)}
      >
        {answersShown ? 'Скрыть ответы' : 'Показать ответы'}
      </Button>

      {answersShown ? (
        <ul className={styles.answers}>
          {pairs.map((pair) => (
            <li key={pair.id}>
              <span lang={pair.sides[0].lang}>{pair.sides[0].text}</span>
              <span aria-hidden="true"> · </span>
              <span lang={pair.sides[1].lang}>{pair.sides[1].text}</span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <h3 className={styles.rewardsTitle}>Награды</h3>
          <ul className={styles.rewards}>
            <li>
              <span className={styles.rewardName}>Опыт</span>+{rewards.xp}
            </li>
            <li>
              <span className={styles.rewardName}>Кристаллы</span>+{rewards.gems}
            </li>
            <li>
              <span className={styles.rewardName}>Жизни</span>+{rewards.hearts}
            </li>
          </ul>
        </>
      )}

      {claimed ? (
        <div className={styles.actions}>
          <Button variant="danger" onClick={onRestart}>
            Начать заново
          </Button>
          <Button onClick={onNext}>Далее</Button>
        </div>
      ) : (
        <Button pending={claiming} onClick={onClaim}>
          Забрать
        </Button>
      )}
    </section>
  )
}
