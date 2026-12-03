import { useNavigate, useParams } from 'react-router'
import { MatchingPairsSession } from '@/features/matching-pairs'
import { routes } from '@/shared/config/routes'
import { sunsetScene } from '@/widgets/scenes'
import { GameLayout } from './GameLayout'

export default function MatchingPairsPage() {
  const { locationId = '', activityId = '' } = useParams()
  const navigate = useNavigate()
  const exit = () => navigate(routes.location(locationId), { viewTransition: true })

  return (
    <GameLayout title="Совпадающие пары" scene={sunsetScene} onBack={exit}>
      <MatchingPairsSession activityId={activityId} onExit={exit} />
    </GameLayout>
  )
}
