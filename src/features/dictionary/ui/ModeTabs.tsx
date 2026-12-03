import markerImage from '@/shared/assets/screens/dictionary/tab-marker@2x.png'
import styles from './ModeTabs.module.css'

interface ModeTabsProps {
  favoritesOnly: boolean
  onFavoritesOnlyChange: (favoritesOnly: boolean) => void
}

/**
 * Вкладки словаря в порядке макета. В демо работает «Избранное»: вкладка
 * включает и выключает отбор избранных слов. Остальные режимы появятся позже.
 */
export function ModeTabs({ favoritesOnly, onFavoritesOnlyChange }: ModeTabsProps) {
  return (
    <nav className={styles.tabs} aria-label="Режимы словаря">
      <img
        className={styles.marker}
        data-visible={favoritesOnly || undefined}
        src={markerImage}
        alt=""
        draggable={false}
      />
      <button
        type="button"
        className={styles.tab}
        aria-pressed={favoritesOnly}
        onClick={() => onFavoritesOnlyChange(!favoritesOnly)}
      >
        <span className={styles.native}>Хержа</span>
        <span className={styles.caption}>Избранное</span>
      </button>
      <button type="button" className={styles.tab} disabled aria-label="Режим заучивания, скоро">
        <span className={styles.native}>Хоам бар</span>
        <span className={styles.caption}>Режим заучивания</span>
      </button>
      <button type="button" className={styles.tab} disabled aria-label="Подборки, скоро">
        <span className={styles.native}>Хоам бар</span>
        <span className={styles.caption}>Подборки</span>
      </button>
    </nav>
  )
}
