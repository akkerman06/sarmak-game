import type { MapNode, RegionMap } from '@/shared/api'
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

/** Карта региона: точки маршрута и линии между ними. */
export function RegionMapView({ map, onOpenNode }: RegionMapViewProps) {
  const nodeById = new Map(map.nodes.map((node) => [node.id, node]))

  return (
    <div className={styles.map}>
      <svg className={styles.route} viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
        {map.route.map(([fromId, toId]) => {
          const from = nodeById.get(fromId)
          const to = nodeById.get(toId)
          if (!from || !to) return null
          return (
            <line
              key={`${fromId}-${toId}`}
              x1={from.position.x}
              y1={from.position.y}
              x2={to.position.x}
              y2={to.position.y}
            />
          )
        })}
      </svg>

      <ul className={styles.nodes}>
        {map.nodes.map((node) => (
          <li
            key={node.id}
            className={styles.node}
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
            <span className={styles.title} aria-hidden="true">
              {node.title}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
