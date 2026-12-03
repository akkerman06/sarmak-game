import { useState } from 'react'
import type { RoundResult, WordPair } from '@/shared/api'
import gemIcon from '@/shared/assets/ui/icon/gem@2x.png'
import heartIcon from '@/shared/assets/ui/icon/heart@2x.png'
import hourglassIcon from '@/shared/assets/ui/icon/hourglass@2x.png'
import restartImage from '@/shared/assets/games/matching-pairs/button-restart@2x.png'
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

/** Панель «Игра завершена»: время, награды, ответы и действия после игры. */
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
        <img className={styles.hourglass} src={hourglassIcon} alt="" />
        Время
        <span className={styles.timeValue}>{formatDuration(stats.durationMs)}</span>
      </p>

      <Button
        variant="ghost"
        size="large"
        className={styles.answersToggle}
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
            <li aria-label={`Опыт: плюс ${rewards.xp}`}>
              <span className={styles.slot}>
                <span className={styles.xpBadge}>XP</span>
              </span>
              <span aria-hidden="true">+{rewards.xp}</span>
            </li>
            <li aria-label={`Кристаллы: плюс ${rewards.gems}`}>
              <span className={styles.slot}>
                <img src={gemIcon} alt="" width={39} height={39} />
              </span>
              <span aria-hidden="true">+{rewards.gems}</span>
            </li>
            <li aria-label={`Жизни: плюс ${rewards.hearts}`}>
              <span className={styles.slot}>
                <img src={heartIcon} alt="" width={49} height={49} />
              </span>
              <span aria-hidden="true">+{rewards.hearts}</span>
            </li>
          </ul>
        </>
      )}

      {claimed ? (
        <div className={styles.actions}>
          {/* Красная кнопка есть в макете только с этой надписью, поэтому она целиком растровая. */}
          <button type="button" className={styles.restart} onClick={onRestart}>
            <img src={restartImage} alt="Начать заново" />
          </button>
          <Button size="large" onClick={onNext}>
            Далее <span aria-hidden="true">»</span>
          </Button>
        </div>
      ) : (
        <Button size="large" className={styles.claim} pending={claiming} onClick={onClaim}>
          Забрать
        </Button>
      )}
    </section>
  )
}
