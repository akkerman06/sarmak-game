import type { ImgHTMLAttributes, Ref } from 'react'
import { sizes, srcSet, type ResponsiveImage } from './pictureSources'
import { useStageScale } from './stageScale'

interface PictureProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'sizes'
> {
  image: ResponsiveImage
  /** Ссылка на сам элемент картинки, например чтобы взять её как текстуру. */
  imgRef?: Ref<HTMLImageElement>
}

/**
 * Иллюстрация, которую браузер сам берёт в подходящем размере. Учитывается
 * плотность экрана и то, насколько сцена уменьшена под окно.
 */
export function Picture({ image, imgRef, alt = '', ...rest }: PictureProps) {
  const scale = useStageScale()

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(image)} sizes={sizes(image, scale)} />
      <img {...rest} ref={imgRef} src={image.fallback} alt={alt} draggable={false} />
    </picture>
  )
}
