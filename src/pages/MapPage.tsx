import { useNavigate } from 'react-router'
import { RegionMapView, useRegionMap } from '@/features/map'
import { routes } from '@/shared/config/routes'
import { Button, ScreenMessage } from '@/shared/ui'
import { GameLayout } from './GameLayout'

export default function MapPage() {
  const navigate = useNavigate()
  const map = useRegionMap()

  return (
    <GameLayout>
      {map.isPending ? <ScreenMessage title="Открываем карту…" /> : null}
      {map.isError ? (
        <ScreenMessage title="Не удалось загрузить карту" tone="alert">
          <Button onClick={() => map.refetch()}>Повторить</Button>
        </ScreenMessage>
      ) : null}
      {map.data ? (
        <RegionMapView map={map.data} onOpenNode={(node) => navigate(routes.location(node.id))} />
      ) : null}
    </GameLayout>
  )
}
