import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys, useApi, type Dictionary, type DictionaryEntry } from '@/shared/api'

export function useDictionary() {
  const api = useApi()
  return useQuery({ queryKey: queryKeys.dictionary, queryFn: () => api.getDictionary() })
}

/**
 * Переключает «избранное» у слова. Звезда меняется сразу, не дожидаясь сервера,
 * а при ошибке словарь возвращается к прежнему виду.
 */
export function useToggleFavorite() {
  const api = useApi()
  const queryClient = useQueryClient()

  const patch = (entryId: string, isFavorite: boolean) =>
    queryClient.setQueryData<Dictionary>(queryKeys.dictionary, (dictionary) =>
      dictionary
        ? {
            entries: dictionary.entries.map((entry) =>
              entry.id === entryId ? { ...entry, isFavorite } : entry,
            ),
          }
        : dictionary,
    )

  return useMutation({
    mutationFn: (entry: DictionaryEntry) => api.setWordFavorite(entry.id, !entry.isFavorite),
    onMutate: async (entry) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.dictionary })
      const previous = queryClient.getQueryData<Dictionary>(queryKeys.dictionary)
      patch(entry.id, !entry.isFavorite)
      return { previous }
    },
    onError: (_error, _entry, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.dictionary, context.previous)
    },
    onSuccess: (saved) => patch(saved.id, saved.isFavorite),
  })
}
