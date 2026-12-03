import { useNavigate } from 'react-router'
import { MapScenery, MapSidebar, RegionMapView, useRegionMap } from '@/features/map'
import background from '@/shared/assets/screens/map/background.webp'
import { routes } from '@/shared/config/routes'
import { Button, ScreenMessage } from '@/shared/ui'
import { GameLayout } from './GameLayout'

export default function MapPage() {
  const navigate = useNavigate()
  const map = useRegionMap()

  return (
    <GameLayout background={background}>
      {map.isPending ? <ScreenMessage title="Открываем карту…" /> : null}
      {map.isError ? (
        <ScreenMessage title="Не удалось загрузить карту" tone="alert">
          <Button onClick={() => map.refetch()}>Повторить</Button>
        </ScreenMessage>
      ) : null}
      {map.data ? (
        <RegionMapView map={map.data} onOpenNode={(node) => navigate(routes.location(node.id))} />
      ) : null}
      <MapSidebar />
      <MapScenery />
    </GameLayout>
  )
}
