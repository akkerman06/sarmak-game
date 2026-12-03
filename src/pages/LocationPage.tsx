import { useNavigate, useParams } from 'react-router'
import { ActivityList, useGameLocation } from '@/features/location'
import { routes } from '@/shared/config/routes'
import { Button, ScreenMessage, useWarmUp } from '@/shared/ui'
import { awakeningScene, locationScene, sunsetScene } from '@/widgets/scenes'
import { GameLayout } from './GameLayout'

export default function LocationPage() {
  const { locationId = '' } = useParams()
  const navigate = useNavigate()
  const location = useGameLocation(locationId)
  useWarmUp(
    () => Promise.all([import('./SarmakAwakeningPage'), import('./MatchingPairsPage')]),
    [awakeningScene.background, sunsetScene.background],
  )

  return (
    <GameLayout
      title={location.data?.title}
      scene={locationScene}
      onBack={() => navigate(routes.map, { viewTransition: true })}
    >
      {location.isPending ? <ScreenMessage title="Загружаем локацию…" /> : null}
      {location.isError ? (
        <ScreenMessage title="Не удалось загрузить локацию" tone="alert">
          <Button onClick={() => location.refetch()}>Повторить</Button>
        </ScreenMessage>
      ) : null}
      {location.data ? (
        <ActivityList
          activities={location.data.activities}
          onOpen={(activity) => {
            if (activity.kind === 'matching-pairs') {
              navigate(routes.matchingPairs(locationId, activity.id), { viewTransition: true })
            }
            if (activity.kind === 'sarmak-awakening') {
              navigate(routes.sarmakAwakening(locationId, activity.id), { viewTransition: true })
            }
          }}
        />
      ) : null}
    </GameLayout>
  )
}
