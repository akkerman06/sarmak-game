import nextImage from '@/shared/assets/games/sarmak-awakening/button-next@2x.png'
import styles from './NextButton.module.css'

interface NextButtonProps {
  /** Этап пройден: кнопка оживает и зовёт дальше. */
  ready: boolean
  onClick: () => void
}

/** Стрелка «дальше» в правом нижнем углу (60×60 в точке 1354,942). */
export function NextButton({ ready, onClick }: NextButtonProps) {
  return (
    <button
      type="button"
      className={styles.next}
      disabled={!ready}
      aria-label={ready ? 'Дальше' : 'Дальше. Сначала разбудите саьрмака'}
      onClick={onClick}
    >
      <img src={nextImage} alt="" draggable={false} />
    </button>
  )
}
