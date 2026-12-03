import sideMenuImage from '@/shared/assets/screens/map/side-menu@2x.webp'
import styles from './MapSidebar.module.css'

/** Разделы бокового меню в порядке макета. В демо открыты карта и словарь. */
const SECTIONS = [
  { id: 'map', label: 'Карта', state: 'current' },
  { id: 'abat', label: 'Абат, азбука', state: 'soon' },
  { id: 'dictionary', label: 'Дошлорг, словарь', state: 'open' },
  { id: 'deshar', label: 'Дешар, чтение', state: 'soon' },
  { id: 'khoam', label: 'Хоам, сообщения', state: 'soon' },
  { id: 'rating', label: 'Рейтинг', state: 'soon' },
] as const

interface MapSidebarProps {
  onOpenDictionary: () => void
}

/**
 * Боковое меню карты (компонент «Боковое меню карты», 217×519 в точке 3,234).
 * Вид берётся из макета одной картинкой, поверх лежат кнопки разделов.
 */
export function MapSidebar({ onOpenDictionary }: MapSidebarProps) {
  return (
    <nav className={styles.sidebar} aria-label="Разделы">
      <img className={styles.art} src={sideMenuImage} alt="" draggable={false} />
      <ul className={styles.items}>
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              className={styles.item}
              data-state={section.state}
              aria-current={section.state === 'current' ? 'page' : undefined}
              disabled={section.state === 'soon'}
              aria-label={section.state === 'soon' ? `${section.label}, скоро` : section.label}
              onClick={section.id === 'dictionary' ? onOpenDictionary : undefined}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
