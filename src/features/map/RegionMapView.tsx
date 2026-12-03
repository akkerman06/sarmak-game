import type { MapNode, RegionMap } from '@/shared/api'
import nodesImage from '@/shared/assets/screens/map/nodes@2x.webp'
import styles from './RegionMapView.module.css'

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
      <img className={styles.nodes} src={nodesImage} alt="" draggable={false} />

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
