import { useNavigate, useParams } from 'react-router'
import { ActivityList, useGameLocation } from '@/features/location'
import background from '@/shared/assets/screens/location/background.webp'
import { routes } from '@/shared/config/routes'
import { Button, ScreenMessage } from '@/shared/ui'
import { GameLayout } from './GameLayout'

export default function LocationPage() {
  const { locationId = '' } = useParams()
  const navigate = useNavigate()
  const location = useGameLocation(locationId)

  return (
    <GameLayout
      title={location.data?.title}
      background={background}
      onBack={() => navigate(routes.map)}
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
              navigate(routes.matchingPairs(locationId, activity.id))
            }
          }}
        />
      ) : null}
    </GameLayout>
  )
}
