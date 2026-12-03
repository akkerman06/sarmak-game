import { useEffect } from 'react'
import { ResultPanel, RewardFlight, useClaimRewards } from '@/entities/round'
import type { SarmakAwakeningRound } from '@/shared/api'
import heroImage from '@/shared/assets/games/sarmak-awakening/hero@2x.webp'
import fireIcon from '@/shared/assets/ui/icon/fire@2x.png'
import hourglassIcon from '@/shared/assets/ui/icon/hourglass@2x.png'
import { formatDuration } from '@/shared/lib'
import { Button, HudPill, ScreenMessage, ScreenTitle } from '@/shared/ui'
import { countAwake, isStageComplete } from '../model/engine'
import { useAwakeningGame } from '../model/useAwakeningGame'
import { useCompleteAwakening } from '../model/useRound'
import { NextButton } from './NextButton'
import styles from './SarmakAwakeningGame.module.css'
import { PairsStage, SentencesStage, SpotlightStage, WordsStage } from './stages'

interface SarmakAwakeningGameProps {
  round: SarmakAwakeningRound
  onRestart: () => void
  onExit: () => void
}

export const GAME_TITLE = 'Пробуждение саьрмака'

const STAGES = {
  words: WordsStage,
  sentences: SentencesStage,
  spotlight: SpotlightStage,
  pairs: PairsStage,
} as const

/** Один раунд игры: четыре этапа с саьрмаками и итог с наградами. */
export function SarmakAwakeningGame({ round, onRestart, onExit }: SarmakAwakeningGameProps) {
  const { state, dispatch } = useAwakeningGame(round)
  const complete = useCompleteAwakening(round.roundId)
  const claim = useClaimRewards(round.roundId)

  const { stage, elapsedMs, attempts, mistakes } = state
  const { isIdle: resultNotSent, mutate: sendResult } = complete
  useEffect(() => {
    if (stage === 'finished' && resultNotSent) {
      sendResult({ durationMs: elapsedMs, moves: attempts, mistakes })
    }
  }, [stage, resultNotSent, sendResult, elapsedMs, attempts, mistakes])

  if (stage === 'finished') {
    if (complete.isError) {
      return (
        <ScreenMessage title="Не удалось сохранить результат" tone="alert">
          <Button onClick={() => sendResult({ durationMs: elapsedMs, moves: attempts, mistakes })}>
            Повторить
          </Button>
        </ScreenMessage>
      )
    }
    if (!complete.data) return <ScreenMessage title="Считаем награды…" />

    return (
      <>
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
        {/* «Персонаж» из шага 17 макета: проводник с духом воды выходит после наград. */}
        {claim.isSuccess ? (
          <img className={styles.hero} src={heroImage} alt="" draggable={false} />
        ) : null}
      </>
    )
  }

  const Stage = STAGES[stage]
  const { awake, total } = countAwake(round, state)

  return (
    <>
      {stage === 'pairs' ? (
        <HudPill
          x={521}
          y={11}
          icon={hourglassIcon}
          iconBox={{ x: 11, y: -1, width: 45, height: 68 }}
          label={`Время раунда: ${formatDuration(elapsedMs)}`}
        >
          {formatDuration(elapsedMs, { padMinutes: false })}
        </HudPill>
      ) : (
        <ScreenTitle>{GAME_TITLE}</ScreenTitle>
      )}

      <p className={styles.counter} aria-label={`Разбужено саьрмаков: ${awake} из ${total}`}>
        <img src={fireIcon} alt="" />
        <span key={awake} className={styles.count}>
          {awake}
        </span>
        <span aria-hidden="true">/ {total}</span>
      </p>

      {/* Ключ перезапускает появление при смене этапа. */}
      <div key={stage} className={styles.stage}>
        <Stage round={round} state={state} dispatch={dispatch} />
      </div>

      {stage === 'pairs' ? null : (
        <NextButton
          ready={isStageComplete(round, state)}
          onClick={() => dispatch({ type: 'advance' })}
        />
      )}
    </>
  )
}
