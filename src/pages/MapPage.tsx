import { useNavigate } from 'react-router'
import { MapLife, MapScenery, MapSidebar, RegionMapView, useRegionMap } from '@/features/map'
import { routes } from '@/shared/config/routes'
import { Button, ScreenMessage, useWarmUp } from '@/shared/ui'
import { dictionaryScene, locationScene, mapScene } from '@/widgets/scenes'
import { GameLayout } from './GameLayout'

export default function MapPage() {
  const navigate = useNavigate()
  const map = useRegionMap()
  useWarmUp(
    () => Promise.all([import('./LocationPage'), import('./DictionaryPage')]),
    [locationScene.background, dictionaryScene.background],
  )

  return (
    <GameLayout scene={mapScene}>
      {map.isPending ? <ScreenMessage title="Открываем карту…" /> : null}
      {map.isError ? (
        <ScreenMessage title="Не удалось загрузить карту" tone="alert">
          <Button onClick={() => map.refetch()}>Повторить</Button>
        </ScreenMessage>
      ) : null}
      {map.data ? (
        <RegionMapView
          map={map.data}
          onOpenNode={(node) => navigate(routes.location(node.id), { viewTransition: true })}
        />
      ) : null}
      <MapLife />
      <MapSidebar onOpenDictionary={() => navigate(routes.dictionary, { viewTransition: true })} />
      <MapScenery />
    </GameLayout>
  )
}
