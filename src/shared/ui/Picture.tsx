import type { ImgHTMLAttributes } from 'react'
import { useStageScale } from './stageScale'

/** Иллюстрация в нескольких файлах, см. picture() в scripts/import-figma-assets.py. */
export interface ResponsiveImage {
  /** AVIF в размере макета. */
  avif1x: string
  /** AVIF вдвое крупнее, для плотных экранов. */
  avif2x: string
  /** WebP в размере макета для браузеров без AVIF. */
  fallback: string
  /** Ширина иллюстрации в пикселях макета. */
  width: number
}

interface PictureProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'sizes'
> {
  image: ResponsiveImage
}

/**
 * Запас чёткости. Меньше единицы: фон движется и лежит под интерфейсом,
 * поэтому лёгкое увеличение растра глаз не замечает, а трафик на телефоне
 * сокращается почти вдвое.
 */
const SHARPNESS = 0.85

/**
 * Иллюстрация, которую браузер сам берёт в подходящем размере. Учитывается
 * плотность экрана и то, насколько сцена уменьшена под окно.
 */
export function Picture({ image, alt = '', ...rest }: PictureProps) {
  const scale = useStageScale()
  const shown = Math.max(1, Math.ceil(image.width * scale * SHARPNESS))

  return (
    <picture>
      <source
        type="image/avif"
        srcSet={`${image.avif1x} ${image.width}w, ${image.avif2x} ${image.width * 2}w`}
        sizes={`${shown}px`}
      />
      <img {...rest} src={image.fallback} alt={alt} draggable={false} />
    </picture>
  )
}
