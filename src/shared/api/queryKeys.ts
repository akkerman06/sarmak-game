/** Ключи кэша запросов. Собраны здесь, чтобы инвалидация была предсказуемой. */
export const queryKeys = {
  me: ['player', 'me'] as const,
  regionMap: ['map'] as const,
  location: (locationId: string) => ['locations', locationId] as const,
  dictionary: ['dictionary'] as const,
  matchingPairsRound: (activityId: string) => ['matching-pairs', 'round', activityId] as const,
}
