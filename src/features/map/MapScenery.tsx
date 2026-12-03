import onlineImage from '@/shared/assets/screens/map/online@2x.webp'
import rightPanelsImage from '@/shared/assets/screens/map/right-panels@2x.webp'
import sarmakDialogImage from '@/shared/assets/screens/map/sarmak-dialog@2x.webp'
import styles from './MapScenery.module.css'

/**
 * Статичные блоки экрана карты, которые в демо показываются как в макете:
 * прогресс региона и задания, «Сейчас онлайн», диалог с саьрмаком, подвал.
 * Их данные (прогресс, задания, список игроков) пока не приходят с backend,
 * поэтому блоки выведены картинками из макета с текстовым описанием.
 */
export function MapScenery() {
  return (
    <>
      <img
        className={styles.rightPanels}
        src={rightPanelsImage}
        alt="Прогресс региона 1,6%. Ежедневное задание: награда 200 опыта, 3 кристалла, 1 жизнь. Собери семейное древо и получи награду."
        draggable={false}
      />
      <img
        className={styles.online}
        src={onlineImage}
        alt="Сейчас онлайн: 6 игроков и ещё 6"
        draggable={false}
      />
      <button
        type="button"
        className={styles.dialog}
        disabled
        aria-label="Диалог с саьрмаком, скоро"
      >
        <img src={sarmakDialogImage} alt="" draggable={false} />
      </button>

      <footer className={styles.footer}>
        <p className={styles.support}>Создано при поддержке doshlorg.ru</p>
        <p>О проекте</p>
        <p>Связаться с нами</p>
        <p>© 2026 Саьрмакхаш. Все права защищены</p>
      </footer>
    </>
  )
}
