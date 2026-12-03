import { useNavigate } from 'react-router'
import { DictionaryView, useDictionary, useToggleFavorite } from '@/features/dictionary'
import { routes } from '@/shared/config/routes'
import { Button, ScreenMessage } from '@/shared/ui'
import { dictionaryScene } from '@/widgets/scenes'
import { GameLayout } from './GameLayout'

export default function DictionaryPage() {
  const navigate = useNavigate()
  const dictionary = useDictionary()
  const toggleFavorite = useToggleFavorite()

  return (
    <GameLayout
      title="Словарь"
      scene={dictionaryScene}
      onBack={() => navigate(routes.map, { viewTransition: true })}
    >
      {dictionary.isPending ? <ScreenMessage title="Листаем словарь…" /> : null}
      {dictionary.isError ? (
        <ScreenMessage title="Не удалось открыть словарь" tone="alert">
          <Button onClick={() => dictionary.refetch()}>Повторить</Button>
        </ScreenMessage>
      ) : null}
      {dictionary.data ? (
        <DictionaryView
          entries={dictionary.data.entries}
          onToggleFavorite={(entry) => toggleFavorite.mutate(entry)}
        />
      ) : null}
    </GameLayout>
  )
}
