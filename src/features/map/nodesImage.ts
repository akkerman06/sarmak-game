import nodesAvif1x from '@/shared/assets/screens/map/nodes@1x.avif'
import nodesFallback from '@/shared/assets/screens/map/nodes@1x.webp'
import nodesAvif2x from '@/shared/assets/screens/map/nodes@2x.avif'
import type { ResponsiveImage } from '@/shared/ui'

/** Слой точек маршрута. Экспортируется, чтобы экран входа мог подгрузить его заранее. */
export const MAP_NODES_IMAGE: ResponsiveImage = {
  avif1x: nodesAvif1x,
  avif2x: nodesAvif2x,
  fallback: nodesFallback,
  width: 1299,
}
