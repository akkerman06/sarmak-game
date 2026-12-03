import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { createQueryClient } from './app/queryClient'
import { createAppRouter } from './app/router'
import { getAccessToken, useSessionStore } from './entities/session'
import { loadApiClient } from './shared/api'
import { env } from './shared/config/env'
import './app/styles/global.css'

const root = document.getElementById('root')
if (!root) throw new Error('Не найден корневой элемент #root')

const queryClient = createQueryClient()
// Код первого экрана и клиент API грузятся одновременно.
const router = createAppRouter()

// Клиент API лежит отдельным чанком (в демо это мок, с backend HTTP-клиент).
// Пока он грузится, на экране остаётся полоса загрузки из index.html.
const api = await loadApiClient({
  mode: env.apiMode,
  baseUrl: env.apiBaseUrl,
  getAccessToken,
  onUnauthorized: () => {
    useSessionStore.getState().clear()
    queryClient.clear()
  },
})

createRoot(root).render(
  <StrictMode>
    <App api={api} queryClient={queryClient} router={router} />
  </StrictMode>,
)
