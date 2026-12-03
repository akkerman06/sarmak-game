import type { CSSProperties } from 'react'
import type { Activity } from '@/shared/api'
import { activityIcons } from './activityIcons'
import styles from './ActivityList.module.css'

interface ActivityListProps {
  activities: readonly Activity[]
  onOpen: (activity: Activity) => void
}

/**
 * Занятия локации: игры, легенда, викторина. Каждое стоит в своей точке
 * сцены, координаты приходят с backend вместе со списком.
 */
export function ActivityList({ activities, onOpen }: ActivityListProps) {
  return (
    <ul className={styles.list}>
      {activities.map((activity, index) => (
        <li
          key={activity.id}
          className={styles.node}
          style={
            {
              left: `${activity.position.x * 100}%`,
              top: `${activity.position.y * 100}%`,
              '--index': index,
            } as CSSProperties
          }
        >
          <button
            type="button"
            className={styles.item}
            data-status={activity.status}
            disabled={activity.status === 'locked'}
            onClick={() => onOpen(activity)}
          >
            <img className={styles.icon} src={activityIcons[activity.kind]} alt="" />
            <span className={styles.title}>{activity.title}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
