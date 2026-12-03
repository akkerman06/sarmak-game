import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '@/shared/lib'
import { Button, ScreenMessage, ScreenTitle } from '@/shared/ui'
import { useAwakeningRound } from '../model/useRound'
import { GAME_TITLE, SarmakAwakeningGame } from './SarmakAwakeningGame'
import { Splash, SPLASH_MS } from './Splash'

interface SarmakAwakeningSessionProps {
  activityId: string
  onExit: () => void
}

/** Показывает заставку, получает раунд и запускает игру. «Начать заново» берёт новый раунд. */
export function SarmakAwakeningSession({ activityId, onExit }: SarmakAwakeningSessionProps) {
  const [attempt, setAttempt] = useState(1)
  const round = useAwakeningRound(activityId, attempt)

  // Заставка держится на экране, пока бабочка не долетит до конца шкалы.
  const [splashOver, setSplashOver] = useState(prefersReducedMotion)
  useEffect(() => {
    if (splashOver) return
    const timeout = setTimeout(() => setSplashOver(true), SPLASH_MS)
    return () => clearTimeout(timeout)
  }, [splashOver])

  if (round.isError) {
    return (
      <ScreenMessage title="Не удалось загрузить игру" tone="alert">
        <Button onClick={() => round.refetch()}>Повторить</Button>
      </ScreenMessage>
    )
  }

  if (round.isPending || !splashOver) {
    return (
      <>
        <ScreenTitle>{GAME_TITLE}</ScreenTitle>
        <Splash />
      </>
    )
  }

  return (
    <SarmakAwakeningGame
      key={round.data.roundId}
      round={round.data}
      onRestart={() => {
        setSplashOver(prefersReducedMotion())
        setAttempt((current) => current + 1)
      }}
      onExit={onExit}
    />
  )
}
