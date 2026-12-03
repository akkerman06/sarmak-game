import type { ImgHTMLAttributes } from 'react'
import { sizes, srcSet, type ResponsiveImage } from './pictureSources'
import { useStageScale } from './stageScale'

interface PictureProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'sizes'
> {
  image: ResponsiveImage
}

/**
 * Иллюстрация, которую браузер сам берёт в подходящем размере. Учитывается
 * плотность экрана и то, насколько сцена уменьшена под окно.
 */
export function Picture({ image, alt = '', ...rest }: PictureProps) {
  const scale = useStageScale()

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(image)} sizes={sizes(image, scale)} />
      <img {...rest} src={image.fallback} alt={alt} draggable={false} />
    </picture>
  )
}
