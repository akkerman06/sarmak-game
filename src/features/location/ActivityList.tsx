import type { Activity } from '@/shared/api'
import styles from './ActivityList.module.css'

interface ActivityListProps {
  activities: readonly Activity[]
  onOpen: (activity: Activity) => void
}

/** Занятия локации: игры, легенда, викторина. */
export function ActivityList({ activities, onOpen }: ActivityListProps) {
  return (
    <ul className={styles.list}>
      {activities.map((activity) => (
        <li key={activity.id}>
          <button
            type="button"
            className={styles.item}
            data-status={activity.status}
            disabled={activity.status === 'locked'}
            onClick={() => onOpen(activity)}
          >
            <span className={styles.icon} aria-hidden="true" />
            <span className={styles.title}>{activity.title}</span>
            {activity.status === 'locked' ? <span className={styles.badge}>Скоро</span> : null}
          </button>
        </li>
      ))}
    </ul>
  )
}
