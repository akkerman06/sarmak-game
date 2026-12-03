import { createBrowserRouter, createMemoryRouter } from 'react-router'
import { env } from '@/shared/config/env'
import { appRoutes } from './routes'

/**
 * Создаёт маршрутизатор. Он сразу начинает грузить код экрана по текущему
 * адресу, поэтому вызывается в самом начале запуска, до остальной подготовки.
 */
export const createAppRouter = () =>
  env.routerMode === 'memory' ? createMemoryRouter(appRoutes) : createBrowserRouter(appRoutes)

export type AppRouter = ReturnType<typeof createAppRouter>
