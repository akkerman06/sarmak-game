import { useState } from 'react'
import { Button, ScreenMessage } from '@/shared/ui'
import { useMatchingPairsRound } from '../model/useRound'
import { MatchingPairsGame } from './MatchingPairsGame'

interface MatchingPairsSessionProps {
  activityId: string
  onExit: () => void
}

/** Получает раунд у backend и запускает игру. «Начать заново» берёт новый раунд. */
export function MatchingPairsSession({ activityId, onExit }: MatchingPairsSessionProps) {
  const [attempt, setAttempt] = useState(1)
  const round = useMatchingPairsRound(activityId, attempt)

  if (round.isPending) return <ScreenMessage title="Раскладываем карточки…" />

  if (round.isError) {
    return (
      <ScreenMessage title="Не удалось загрузить игру" tone="alert">
        <Button onClick={() => round.refetch()}>Повторить</Button>
      </ScreenMessage>
    )
  }

  return (
    <MatchingPairsGame
      key={round.data.roundId}
      round={round.data}
      onRestart={() => setAttempt((current) => current + 1)}
      onExit={onExit}
    />
  )
}
