import { useRouteError } from 'react-router'
import { Button, ScreenMessage, Stage } from '@/shared/ui'

/** Экран на случай непредвиденной ошибки в любом маршруте. */
export function RouteError() {
  const error = useRouteError()
  console.error(error)

  return (
    <Stage>
      <ScreenMessage title="Что-то пошло не так" tone="alert">
        <Button onClick={() => window.location.reload()}>Обновить страницу</Button>
      </ScreenMessage>
    </Stage>
  )
}
