import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import type { DictionaryEntry } from '@/shared/api'
import { demoDictionary } from '@/shared/api/mock/fixtures'
import { DictionaryView } from './DictionaryView'

/** Обёртка играет роль сервера: хранит словарь и переключает избранное. */
function Harness() {
  const [entries, setEntries] = useState<DictionaryEntry[]>(demoDictionary)
  return (
    <DictionaryView
      entries={entries}
      onToggleFavorite={(target) =>
        setEntries((current) =>
          current.map((entry) =>
            entry.id === target.id ? { ...entry, isFavorite: !entry.isFavorite } : entry,
          ),
        )
      }
    />
  )
}

const rows = (label: string) =>
  within(screen.getByRole('region', { name: label })).getAllByRole('listitem')
const card = () => screen.getByRole('article')

describe('экран словаря', () => {
  it('открывается на избранном с карточкой первого слова', () => {
    render(<Harness />)

    expect(rows('Избранные слова')).toHaveLength(7)
    expect(screen.queryByRole('button', { name: 'Открыть слово Шура' })).not.toBeInTheDocument()
    expect(within(card()).getByRole('heading', { name: 'Маькх' })).toBeInTheDocument()
    expect(within(card()).getAllByRole('listitem')).toHaveLength(2)
  })

  it('показывает все слова, когда вкладка «Избранное» выключена', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: /Избранное/ }))

    expect(rows('Все слова')).toHaveLength(demoDictionary.length)
  })

  it('ищет по ингушскому слову и по переводу', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: /Избранное/ }))

    await user.type(screen.getByRole('searchbox', { name: 'Найти слово на ингушском' }), 'т1')
    expect(rows('Все слова')).toHaveLength(1)
    expect(within(card()).getByRole('heading', { name: 'ТӀоа' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Очистить поиск' }))
    await user.click(screen.getByRole('button', { name: /Поменять направление/ }))
    await user.type(screen.getByRole('searchbox', { name: 'Найти слово на русском' }), 'сол')

    const found = rows('Все слова')
    expect(found).toHaveLength(2)
    expect(found[0]).toHaveTextContent('Тух')
    expect(found[1]).toHaveTextContent('Малх')
  })

  it('сообщает, когда ничего не найдено', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.type(screen.getByRole('searchbox'), 'ъъъ')

    expect(screen.getByRole('status')).toHaveTextContent('Такого слова пока нет')
  })

  it('открывает карточку выбранного слова', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Открыть слово Нахча' }))

    expect(within(card()).getByRole('heading', { name: 'Нахча' })).toBeInTheDocument()
    expect(within(card()).getByText(/Примеры к этому слову появятся/)).toBeInTheDocument()
  })

  it('при перелистывании оставляет на карточке только текущее слово', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    for (const word of ['Дулх', 'Фуаш', 'Тух', 'Маькх', 'Нахча']) {
      await user.click(screen.getByRole('button', { name: `Открыть слово ${word}` }))
    }

    expect(within(card()).getAllByRole('heading', { level: 2 })).toHaveLength(1)
    expect(within(card()).getByRole('heading', { level: 2 })).toHaveTextContent('Нахча')
    expect(within(card()).getAllByText('сущ.')).toHaveLength(1)
  })

  it('переходит к слову той же темы прямо с карточки', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Открыть слово Тух' }))

    await user.click(within(card()).getByRole('button', { name: 'Перейти к слову Шура' }))

    expect(within(card()).getByRole('heading', { name: 'Шура' })).toBeInTheDocument()
  })

  it('убирает слово из избранного и возвращает его звездой', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const list = () => screen.getByRole('region', { name: /слова$/ })

    await user.click(within(list()).getByRole('button', { name: 'Дулх: в избранном' }))
    expect(rows('Избранные слова')).toHaveLength(6)

    await user.click(screen.getByRole('button', { name: /Избранное/ }))
    const star = within(list()).getByRole('button', { name: 'Дулх: в избранном' })
    expect(star).toHaveAttribute('aria-pressed', 'false')

    await user.click(star)
    expect(within(list()).getByRole('button', { name: 'Дулх: в избранном' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('прячет перевод для самопроверки и открывает его по нажатию', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Скрыть перевод для самопроверки' }))
    const hidden = within(card()).getByRole('button', { name: 'Показать перевод' })
    expect(hidden).toHaveAttribute('data-hidden')

    await user.click(hidden)
    expect(within(card()).getByRole('button', { name: 'Перевод: Хлеб' })).not.toHaveAttribute(
      'data-hidden',
    )
  })
})
