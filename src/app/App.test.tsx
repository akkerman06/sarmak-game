import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getAccessToken, useSessionStore } from '@/entities/session'
import { createMockClient } from '@/shared/api/mock/mockClient'
import { demoAwakening, demoWordPairs } from '@/shared/api/mock/fixtures'
import { AppProviders } from './AppProviders'
import { createQueryClient } from './queryClient'
import { appRoutes } from './routes'

function renderApp(initialPath = '/') {
  const api = createMockClient({ latencyMs: 0, getAccessToken })
  const router = createMemoryRouter(appRoutes, { initialEntries: [initialPath] })
  render(
    <AppProviders api={api} queryClient={createQueryClient()}>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return { router }
}

describe('сквозной сценарий демо', () => {
  beforeEach(() => {
    useSessionStore.getState().clear()
    // Без перемешивания пары лежат подряд, и тест знает, какие карточки открывать.
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('отправляет гостя на экран входа', async () => {
    renderApp('/map')

    expect(await screen.findByRole('heading', { name: 'Добро пожаловать!' })).toBeInTheDocument()
  })

  it('показывает ошибку при неверных данных входа', async () => {
    const user = userEvent.setup()
    renderApp('/login')

    await user.type(await screen.findByLabelText('Электронная почта'), 'player@example.com')
    await user.type(screen.getByLabelText('Пароль'), '12345')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    // Короткий пароль отсекает сам браузер, запрос на сервер не уходит.
    expect(getAccessToken()).toBeNull()
  })

  it('проводит игрока от входа до получения наград', async () => {
    const user = userEvent.setup()
    renderApp('/login')

    await user.type(await screen.findByLabelText('Электронная почта'), 'player@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'secret-password')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    await user.click(await screen.findByRole('button', { name: 'Малгобек, открыто' }))
    expect(screen.getByRole('button', { name: 'Сагопши, закрыто' })).toBeDisabled()

    const games = await screen.findAllByRole('button', { name: /Совпадающие пары/ })
    await user.click(games[0]!)

    const board = await screen.findByRole('group', { name: 'Игровое поле' })
    for (let found = 0; found < demoWordPairs.length; found += 1) {
      const hidden = within(board).getAllByRole('button', { name: /Закрытая карточка/ })
      await user.click(hidden[0]!)
      await user.click(hidden[1]!)
    }

    expect(await screen.findByRole('heading', { name: 'Игра завершена' })).toBeInTheDocument()
    expect(screen.getByLabelText('Кристаллы: 450')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Забрать' }))

    expect(await screen.findByLabelText('Кристаллы: 453')).toBeInTheDocument()
    expect(screen.getByLabelText('Жизни: 5 из 9')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Далее/ }))
    expect(await screen.findByRole('heading', { name: 'Малгобек' })).toBeInTheDocument()
  })

  it('открывает словарь из бокового меню карты', async () => {
    const user = userEvent.setup()
    renderApp('/login')

    await user.type(await screen.findByLabelText('Электронная почта'), 'player@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'secret-password')
    await user.click(screen.getByRole('button', { name: 'Войти' }))
    await user.click(await screen.findByRole('button', { name: 'Дошлорг, словарь' }))

    expect(await screen.findByRole('heading', { name: 'Словарь' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Маькх' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Назад' }))
    expect(await screen.findByRole('button', { name: 'Малгобек, открыто' })).toBeInTheDocument()
  })

  it('проводит игрока через «Пробуждение саьрмака» до наград', async () => {
    const user = userEvent.setup()
    renderApp('/login')
    const click = (name: string | RegExp) => user.click(screen.getByRole('button', { name }))

    await user.type(await screen.findByLabelText('Электронная почта'), 'player@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'secret-password')
    await click('Войти')
    await user.click(await screen.findByRole('button', { name: 'Малгобек, открыто' }))
    const games = await screen.findAllByRole('button', { name: 'Игра «Пробуждение саьрмака»' })
    await user.click(games[0]!)

    // Этап слов: каждое слово нужно прослушать и произнести.
    await screen.findByRole('article', { name: 'март, муткъал' })
    expect(screen.getAllByRole('button', { name: /спит$/ })).toHaveLength(3)
    expect(screen.getByRole('button', { name: /^Дальше/ })).toBeDisabled()
    for (const word of demoAwakening.words) {
      await click(`Послушать: ${word.translation}, ${word.native}`)
      await click(`Произнести: ${word.translation}, ${word.native}`)
    }
    expect(screen.getAllByRole('button', { name: /проснулся/ })).toHaveLength(3)
    expect(screen.getByLabelText('Разбужено саьрмаков: 3 из 6')).toBeInTheDocument()
    await click('Дальше')

    // Этап предложений.
    for (const sentence of demoAwakening.sentences) await click(`Послушать: ${sentence.text}`)
    expect(screen.getByRole('button', { name: /Зелёный саьрмак проснулся/ })).toBeInTheDocument()
    await click('Дальше')

    // Слово с примером.
    const { word, sentence } = demoAwakening.spotlight
    await click(`Послушать: ${word.translation}, ${word.native}`)
    await click(`Произнести: ${word.translation}, ${word.native}`)
    await click(`Послушать: ${sentence.text}`)
    await click('Дальше')

    // Пары: сначала ошибка, потом все верные.
    const board = screen.getByRole('group', { name: 'Слова и переводы' })
    const plate = (text: string) => within(board).getByRole('button', { name: text })
    await user.click(plate('баьццара'))
    await user.click(plate('красный'))
    expect(plate('красный')).toHaveAttribute('data-state', 'wrong')
    await waitFor(() => expect(plate('красный')).toHaveAttribute('data-state', 'idle'), {
      timeout: 2000,
    })
    for (const pair of demoAwakening.pairs) {
      await user.click(plate(pair.sides[1].text))
      await user.click(plate(pair.sides[0].text))
    }
    expect(screen.getByRole('button', { name: /Бурый саьрмак проснулся/ })).toBeInTheDocument()
    await click('Отправить ответы')

    expect(await screen.findByRole('heading', { name: 'Игра завершена' })).toBeInTheDocument()
    await click('Забрать')
    const gems = await screen.findByRole('group', { name: 'Кристаллы: 453' })
    expect(gems).toBeInTheDocument()
  })
})
