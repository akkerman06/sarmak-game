import { useEffect } from 'react'

/**
 * Назначает фон полей вокруг кадра. Экран передаёт сюда свою фоновую
 * иллюстрацию, и в окнах больше 1440×1024 она закрывает свободное место.
 */
export function useStageBackdrop(imageUrl: string | undefined) {
  useEffect(() => {
    if (!imageUrl) return
    const root = document.documentElement
    root.style.setProperty('--stage-backdrop', `url("${imageUrl}")`)
    return () => {
      root.style.removeProperty('--stage-backdrop')
    }
  }, [imageUrl])
}
