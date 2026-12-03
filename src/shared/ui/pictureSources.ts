/** Иллюстрация в нескольких файлах, см. picture() в scripts/import-figma-assets.py. */
export interface ResponsiveImage {
  /** AVIF в размере макета. */
  avif1x: string
  /** AVIF вдвое крупнее, для плотных экранов. */
  avif2x: string
  /** WebP в размере макета для браузеров без AVIF. */
  fallback: string
  /** Крошечная копия для размытых полей вокруг кадра. */
  blur?: string
  /** Ширина иллюстрации в пикселях макета. */
  width: number
}

/**
 * Запас чёткости. Меньше единицы: фон движется и лежит под интерфейсом,
 * поэтому лёгкое увеличение растра глаз не замечает, а трафик на телефоне
 * сокращается почти вдвое.
 */
const SHARPNESS = 0.85

export const srcSet = (image: ResponsiveImage) =>
  `${image.avif1x} ${image.width}w, ${image.avif2x} ${image.width * 2}w`
export const sizes = (image: ResponsiveImage, scale: number) =>
  `${Math.max(1, Math.ceil(image.width * scale * SHARPNESS))}px`
