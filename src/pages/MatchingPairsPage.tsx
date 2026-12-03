import { useNavigate, useParams } from 'react-router'
import { MatchingPairsSession } from '@/features/matching-pairs'
import background from '@/shared/assets/games/matching-pairs/background.webp'
import { routes } from '@/shared/config/routes'
import { GameLayout } from './GameLayout'

export default function MatchingPairsPage() {
  const { locationId = '', activityId = '' } = useParams()
  const navigate = useNavigate()
  const exit = () => navigate(routes.location(locationId))

  return (
    <GameLayout title="Совпадающие пары" background={background} onBack={exit}>
      <MatchingPairsSession activityId={activityId} onExit={exit} />
    </GameLayout>
  )
}
