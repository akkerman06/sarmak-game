import type { MapNode, RegionMap } from '@/shared/api'
import nodesAvif1x from '@/shared/assets/screens/map/nodes@1x.avif'
import nodesFallback from '@/shared/assets/screens/map/nodes@1x.webp'
import nodesAvif2x from '@/shared/assets/screens/map/nodes@2x.avif'
import { Picture, type ResponsiveImage } from '@/shared/ui'
import styles from './RegionMapView.module.css'

const NODES: ResponsiveImage = {
  avif1x: nodesAvif1x,
  avif2x: nodesAvif2x,
  fallback: nodesFallback,
  width: 1299,
}

interface RegionMapViewProps {
  map: RegionMap
  onOpenNode: (node: MapNode) => void
}

const STATUS_LABEL: Record<MapNode['status'], string> = {
  locked: 'закрыто',
  available: 'открыто',
  completed: 'пройдено',
}

/**
 * Точки маршрута на карте региона.
 *
 * Сами точки, подписи и пунктир маршрута нарисованы в макете одним слоем
 * и выводятся картинкой. Поверх лежат кнопки из данных: открытые точки
 * нажимаются, закрытые остаются в разметке для экранных читалок.
 * Когда появятся отдельные спрайты точек, картинка заменится отрисовкой
 * по статусам без изменений вокруг.
 */
export function RegionMapView({ map, onOpenNode }: RegionMapViewProps) {
  return (
    <div className={styles.map}>
      <Picture className={styles.nodes} image={NODES} />

      <ul className={styles.hotspots}>
        {map.nodes.map((node) => (
          <li
            key={node.id}
            className={styles.hotspot}
            style={{ left: `${node.position.x * 100}%`, top: `${node.position.y * 100}%` }}
          >
            <button
              type="button"
              className={styles.marker}
              data-status={node.status}
              disabled={node.status === 'locked'}
              aria-label={`${node.title}, ${STATUS_LABEL[node.status]}`}
              onClick={() => onOpenNode(node)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
