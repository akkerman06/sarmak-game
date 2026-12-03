import sideMenuImage from '@/shared/assets/screens/map/side-menu@2x.webp'
import styles from './MapSidebar.module.css'

/** Разделы бокового меню в порядке макета. В демо работает только карта. */
const SECTIONS = [
  { id: 'map', label: 'Карта', current: true },
  { id: 'abat', label: 'Абат, азбука', current: false },
  { id: 'doshlorg', label: 'Дошлорг, словарь', current: false },
  { id: 'deshar', label: 'Дешар, чтение', current: false },
  { id: 'khoam', label: 'Хоам, сообщения', current: false },
  { id: 'rating', label: 'Рейтинг', current: false },
] as const

/**
 * Боковое меню карты (компонент «Боковое меню карты», 217×519 в точке 3,234).
 * Вид берётся из макета одной картинкой, поверх лежат кнопки разделов.
 */
export function MapSidebar() {
  return (
    <nav className={styles.sidebar} aria-label="Разделы">
      <img className={styles.art} src={sideMenuImage} alt="" draggable={false} />
      <ul className={styles.items}>
        {SECTIONS.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              className={styles.item}
              aria-current={section.current ? 'page' : undefined}
              disabled={!section.current}
              aria-label={section.current ? section.label : `${section.label}, скоро`}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
