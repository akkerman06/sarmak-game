import { useEffect, useRef, useState } from 'react'
import type { MatchingPairsRound } from '@/shared/api'
import pauseImage from '@/shared/assets/ui/hud/button-pause@2x.png'
import soundImage from '@/shared/assets/ui/hud/button-sound@2x.png'
import hourglassIcon from '@/shared/assets/ui/icon/hourglass@2x.png'
import { formatDuration } from '@/shared/lib'
import { Button, HudPill, IconButton, ScreenMessage, useAmbient } from '@/shared/ui'
import { useMatchingPairsGame } from '../model/useMatchingPairsGame'
import { useClaimRewards, useCompleteRound } from '../model/useRound'
import { Board } from './Board'
import { cardCenter } from './boardGeometry'
import styles from './MatchingPairsGame.module.css'
import { ProgressBar } from './ProgressBar'
import { ResultPanel } from './ResultPanel'
import { RewardFlight } from './RewardFlight'

interface MatchingPairsGameProps {
  round: MatchingPairsRound
  onRestart: () => void
  onExit: () => void
}

/** Один раунд игры от раскладки карточек до получения наград. */
export function MatchingPairsGame({ round, onRestart, onExit }: MatchingPairsGameProps) {
  const game = useMatchingPairsGame(round.pairs, { autoStart: true })
  const complete = useCompleteRound(round.roundId)
  const claim = useClaimRewards(round.roundId)
  // Звуков в демо ещё нет. Кнопка хранит выбор игрока, чтобы подключить их без правок экрана.
  const [muted, setMuted] = useState(false)

  const { state } = game
  const { phase, elapsedMs, moves, mistakes } = state
  const { isIdle: resultNotSent, mutate: sendResult } = complete

  useEffect(() => {
    if (phase === 'finished' && resultNotSent) {
      sendResult({ durationMs: elapsedMs, moves, mistakes })
    }
  }, [phase, resultNotSent, sendResult, elapsedMs, moves, mistakes])

  // Искры над только что найденной парой, а в конце раунда салют над полем.
  const ambient = useAmbient()
  const celebrated = useRef(0)
  const matchedCount = state.matchedPairIds.length
  useEffect(() => {
    if (matchedCount <= celebrated.current) return
    celebrated.current = matchedCount
    const pairId = state.matchedPairIds[matchedCount - 1]
    state.cards.forEach((card, index) => {
      if (card.pairId !== pairId) return
      const { x, y } = cardCenter(index, round.columns)
      ambient.burst(x, y, { count: 22, power: 260 })
    })
    if (matchedCount === round.pairs.length) {
      for (const [x, y] of [
        [420, 420],
        [720, 330],
        [1020, 420],
      ] as const) {
        ambient.burst(x, y, { count: 46, power: 420 })
      }
    }
  }, [matchedCount, state.matchedPairIds, state.cards, round.columns, round.pairs.length, ambient])

  const timer = (
    <HudPill
      x={521}
      y={11}
      icon={hourglassIcon}
      iconBox={{ x: 11, y: -1, width: 45, height: 68 }}
      label={`Время раунда: ${formatDuration(elapsedMs)}`}
    >
      {formatDuration(elapsedMs, { padMinutes: false })}
    </HudPill>
  )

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
      <>
        {timer}
        <ResultPanel
          result={complete.data}
          pairs={round.pairs}
          claimed={claim.isSuccess}
          claiming={claim.isPending}
          onClaim={() => claim.mutate()}
          onRestart={onRestart}
          onNext={onExit}
        />
        {claim.isPending || claim.isSuccess ? <RewardFlight /> : null}
      </>
    )
  }

  const paused = phase === 'paused'

  return (
    <>
      {timer}
      <IconButton
        image={pauseImage}
        label="Пауза"
        x={105}
        y={171}
        aria-pressed={paused}
        onClick={paused ? game.resume : game.pause}
      />
      <IconButton
        image={soundImage}
        label="Звук"
        x={186}
        y={172}
        aria-pressed={muted}
        onClick={() => setMuted((current) => !current)}
      />

      <ProgressBar
        value={state.matchedPairIds.length}
        max={round.pairs.length}
        label="Найдено пар"
      />

      <Board state={state} columns={round.columns} onFlip={game.flip} />

      {paused ? (
        <div className={styles.pause} role="status">
          <p>Пауза</p>
          <Button onClick={game.resume}>Продолжить</Button>
        </div>
      ) : null}
    </>
  )
}
