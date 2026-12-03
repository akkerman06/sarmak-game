import { Outlet } from 'react-router'
import { ScreenMessage, Stage } from '@/shared/ui'

/** Корневой каркас: сцена, внутри которой сменяются экраны. */
export function RootLayout() {
  return (
    <Stage>
      <Outlet />
    </Stage>
  )
}

/** Показывается, пока грузится код первого экрана. */
export function RootFallback() {
  return (
    <Stage>
      <ScreenMessage title="Загрузка…" />
    </Stage>
  )
}
