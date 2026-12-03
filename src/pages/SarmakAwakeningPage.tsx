import { useNavigate, useParams } from 'react-router'
import { SarmakAwakeningSession } from '@/features/sarmak-awakening'
import { routes } from '@/shared/config/routes'
import { awakeningScene } from '@/widgets/scenes'
import { GameLayout } from './GameLayout'

export default function SarmakAwakeningPage() {
  const { locationId = '', activityId = '' } = useParams()
  const navigate = useNavigate()
  const exit = () => navigate(routes.location(locationId), { viewTransition: true })

  return (
    <GameLayout scene={awakeningScene} onBack={exit}>
      <SarmakAwakeningSession activityId={activityId} onExit={exit} />
    </GameLayout>
  )
}
