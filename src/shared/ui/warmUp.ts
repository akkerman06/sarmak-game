import { useEffect } from 'react'
import { whenIdle } from '@/shared/lib'
import { sizes, srcSet, type ResponsiveImage } from './pictureSources'
import { getStageScale } from './stageScale'

/** Экономия трафика включена в браузере: заранее ничего не качаем. */
const savesData = () =>
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)

/**
 * Готовит следующий экран, пока игрок занят текущим: в простое браузера
 * подгружает код экрана и его иллюстрации. Переход после этого мгновенный.
 */
export function useWarmUp(loadCode: () => Promise<unknown>, images: readonly ResponsiveImage[]) {
  useEffect(() => {
    if (import.meta.env.MODE === 'test' || savesData()) return
    return whenIdle(() => {
      void loadCode().catch(() => {
        // Нет сети: экран загрузится обычным путём, когда игрок до него дойдёт.
      })
      for (const image of images) {
        if (document.head.querySelector(`link[data-warm="${image.avif1x}"]`)) continue
        const link = document.createElement('link')
        link.rel = 'preload'
        link.as = 'image'
        link.type = 'image/avif'
        link.imageSrcset = srcSet(image)
        link.imageSizes = sizes(image, getStageScale())
        link.dataset.warm = image.avif1x
        document.head.append(link)
      }
    })
    // Набор экранов для подготовки у страницы постоянный.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
