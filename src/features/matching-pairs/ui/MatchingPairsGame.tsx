import { useEffect } from 'react'
import type { MatchingPairsRound } from '@/shared/api'
import { formatDuration } from '@/shared/lib'
import { Button, ScreenMessage } from '@/shared/ui'
import { selectProgress } from '../model/engine'
import { useMatchingPairsGame } from '../model/useMatchingPairsGame'
import { useClaimRewards, useCompleteRound } from '../model/useRound'
import { Board } from './Board'
import styles from './MatchingPairsGame.module.css'
import { ResultPanel } from './ResultPanel'

interface MatchingPairsGameProps {
  round: MatchingPairsRound
  onRestart: () => void
  onExit: () => void
}

/** Один раунд игры от заставки до получения наград. */
export function MatchingPairsGame({ round, onRestart, onExit }: MatchingPairsGameProps) {
  const game = useMatchingPairsGame(round.pairs)
  const complete = useCompleteRound(round.roundId)
  const claim = useClaimRewards(round.roundId)

  const { state } = game
  const { phase, elapsedMs, moves, mistakes } = state
  const { isIdle: resultNotSent, mutate: sendResult } = complete

  useEffect(() => {
    if (phase === 'finished' && resultNotSent) {
      sendResult({ durationMs: elapsedMs, moves, mistakes })
    }
  }, [phase, resultNotSent, sendResult, elapsedMs, moves, mistakes])

  if (phase === 'ready') {
    return (
      <div className={styles.center}>
        <Button onClick={game.start}>Начать игру</Button>
      </div>
    )
  }

  if (phase === 'finished') {
    if (complete.isError) {
      return (
        <ScreenMessage title="Не удалось сохранить результат" tone="alert">
          <Button onClick={() => sendResult({ durationMs: elapsedMs, moves, mistakes })}>
            Повторить
          </Button>
        </ScreenMessage>
      )
    }
    if (!complete.data) return <ScreenMessage title="Считаем награды…" />

    return (
      <div className={styles.center}>
        <ResultPanel
          result={complete.data}
          pairs={round.pairs}
          claimed={claim.isSuccess}
          claiming={claim.isPending}
          onClaim={() => claim.mutate()}
          onRestart={onRestart}
          onNext={onExit}
        />
      </div>
    )
  }

  const paused = phase === 'paused'
  const progress = selectProgress(state)

  return (
    <div className={styles.play}>
      <div className={styles.toolbar}>
        <Button variant="ghost" onClick={paused ? game.resume : game.pause}>
          {paused ? 'Продолжить' : 'Пауза'}
        </Button>
        <p className={styles.timer} aria-label="Время раунда">
          {formatDuration(elapsedMs)}
        </p>
      </div>

      <div
        className={styles.progress}
        role="progressbar"
        aria-label="Найдено пар"
        aria-valuemin={0}
        aria-valuemax={round.pairs.length}
        aria-valuenow={state.matchedPairIds.length}
      >
        <div className={styles.progressFill} style={{ width: `${progress * 100}%` }} />
      </div>

      <div className={styles.boardArea}>
        <Board state={state} columns={round.columns} onFlip={game.flip} />
        {paused ? (
          <div className={styles.pauseOverlay}>
            <p>Пауза</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
