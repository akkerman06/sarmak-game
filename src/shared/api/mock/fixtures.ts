/**
 * Демо-данные для режима без backend.
 *
 * Имена, числа и состав экранов взяты из макетов Figma.
 * Координаты точек карты и словарные пары предварительные:
 * координаты уточняются по макету, а слова должен проверить носитель языка.
 */
import type { GameLocation, Player, RegionMap, WordPair } from '../schemas'

export const demoPlayer: Player = {
  id: 'player-demo',
  name: 'Джаррах',
  avatarUrl: null,
  level: 18,
  xp: 2358,
  xpToNextLevel: 3000,
  gems: 450,
  hearts: 4,
  heartsMax: 9,
  streakDays: 58,
}

export const demoRegionMap: RegionMap = {
  regionId: 'ingushetia',
  progressPercent: 1.6,
  nodes: [
    { id: 'malgobek', title: 'Малгобек', status: 'available', position: { x: 0.197, y: 0.177 } },
    { id: 'sagopshi', title: 'Сагопши', status: 'locked', position: { x: 0.223, y: 0.32 } },
    { id: 'psedakh', title: 'Пседах', status: 'locked', position: { x: 0.197, y: 0.445 } },
    {
      id: 'zyazikov-yurt',
      title: 'Зязиков-Юрт',
      status: 'locked',
      position: { x: 0.428, y: 0.41 },
    },
    { id: 'achaluki', title: 'Ачалуки', status: 'locked', position: { x: 0.465, y: 0.536 } },
    { id: 'plievo', title: 'Плиево', status: 'locked', position: { x: 0.625, y: 0.66 } },
    { id: 'barsuki', title: 'Барсуки', status: 'locked', position: { x: 0.5, y: 0.727 } },
    { id: 'gazi-yurt', title: 'Гази-Юрт', status: 'locked', position: { x: 0.61, y: 0.86 } },
    { id: 'yandare', title: 'Яндаре', status: 'locked', position: { x: 0.753, y: 0.818 } },
    {
      id: 'nesterovskaya',
      title: 'Нестеровская',
      status: 'locked',
      position: { x: 0.947, y: 0.814 },
    },
    { id: 'ekazhevo', title: 'Экажево', status: 'locked', position: { x: 0.477, y: 0.923 } },
  ],
  route: [
    ['malgobek', 'sagopshi'],
    ['sagopshi', 'psedakh'],
    ['sagopshi', 'zyazikov-yurt'],
    ['zyazikov-yurt', 'achaluki'],
    ['achaluki', 'plievo'],
    ['achaluki', 'barsuki'],
    ['barsuki', 'ekazhevo'],
    ['plievo', 'gazi-yurt'],
    ['gazi-yurt', 'yandare'],
    ['yandare', 'nesterovskaya'],
  ],
}

export const demoLocations: Record<string, GameLocation> = {
  malgobek: {
    id: 'malgobek',
    title: 'Малгобек',
    activities: [
      {
        id: 'malgobek-awakening',
        kind: 'sarmak-awakening',
        title: 'Игра «Пробуждение сьармака»',
        status: 'locked',
      },
      {
        id: 'malgobek-flight',
        kind: 'sarmak-flight',
        title: 'Игра «Полёт на сьармаке»',
        status: 'locked',
      },
      {
        id: 'malgobek-pairs',
        kind: 'matching-pairs',
        title: 'Игра «Совпадающие пары»',
        status: 'available',
      },
      { id: 'malgobek-legend', kind: 'legend', title: 'Легенда', status: 'locked' },
      {
        id: 'malgobek-maze',
        kind: 'maze-chase',
        title: 'Игра «Погоня в лабиринте»',
        status: 'locked',
      },
      {
        id: 'malgobek-shards',
        kind: 'reality-shards',
        title: 'Игра «Осколки реальности»',
        status: 'locked',
      },
      { id: 'malgobek-match-up', kind: 'match-up', title: 'Игра «Сопоставить»', status: 'locked' },
      { id: 'malgobek-quiz', kind: 'final-quiz', title: 'Финальная викторина', status: 'locked' },
    ],
  },
}

/** Словарные пары «русский ↔ ингушский» для демо-раунда. */
export const demoWordPairs: WordPair[] = [
  pair('water', 'вода', 'хий'),
  pair('bread', 'хлеб', 'маькх'),
  pair('sun', 'солнце', 'малх'),
  pair('mother', 'мать', 'нана'),
  pair('father', 'отец', 'да'),
  pair('mountain', 'гора', 'лоам'),
  pair('horse', 'конь', 'говр'),
  pair('wolf', 'волк', 'борз'),
  pair('word', 'слово', 'дош'),
]

function pair(id: string, ru: string, inh: string): WordPair {
  return {
    id,
    sides: [
      { text: ru, lang: 'ru' },
      { text: inh, lang: 'inh' },
    ],
  }
}
