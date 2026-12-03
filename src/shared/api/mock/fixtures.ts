/**
 * Демо-данные для режима без backend.
 *
 * Имена, числа, состав экранов и координаты взяты из макетов Figma
 * (кадр 1440×1024). Словарные пары предварительные, их должен проверить
 * носитель языка.
 */
import type { Activity, GameLocation, MapNode, Player, RegionMap, WordPair } from '../schemas'

const STAGE = { width: 1440, height: 1024 }

/** Переводит координаты кадра в доли сцены, в которых их отдаёт API. */
const at = (x: number, y: number) => ({
  x: Number((x / STAGE.width).toFixed(4)),
  y: Number((y / STAGE.height).toFixed(4)),
})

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

const lockedNode = (id: string, title: string, x: number, y: number): MapNode => ({
  id,
  title,
  status: 'locked',
  position: at(x, y),
})

export const demoRegionMap: RegionMap = {
  regionId: 'ingushetia',
  progressPercent: 1.6,
  nodes: [
    { id: 'malgobek', title: 'Малгобек', status: 'available', position: at(281, 175) },
    lockedNode('sagopshi', 'Сагопши', 330, 328),
    lockedNode('psedakh', 'Пседах', 285, 455),
    lockedNode('zyazikov-yurt', 'Зязиков-Юрт', 616, 417),
    lockedNode('achaluki', 'Ачалуки', 670, 549),
    lockedNode('plievo', 'Плиево', 900, 671),
    lockedNode('barsuki', 'Барсуки', 721, 740),
    lockedNode('gazi-yurt', 'Гази-Юрт', 878, 871),
    lockedNode('yandare', 'Яндаре', 1084, 837),
    lockedNode('nesterovskaya', 'Нестеровская', 1361, 829),
    lockedNode('ekazhevo', 'Экажево', 685, 944),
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

const activity = (
  id: string,
  kind: Activity['kind'],
  title: string,
  x: number,
  y: number,
  status: Activity['status'] = 'locked',
): Activity => ({ id: `malgobek-${id}`, kind, title, status, position: at(x, y) })

export const demoLocations: Record<string, GameLocation> = {
  malgobek: {
    id: 'malgobek',
    title: 'Малгобек',
    activities: [
      activity('awakening', 'sarmak-awakening', 'Игра «Пробуждение саьрмака»', 368, 288),
      activity('flight', 'sarmak-flight', 'Игра «Полёт на саьрмаке»', 230, 465),
      activity('pairs', 'matching-pairs', 'Игра «Совпадающие пары»', 271, 673, 'available'),
      activity('legend', 'legend', 'Легенда о Боткъий Ширткъа', 447, 812),
      activity('awakening-2', 'sarmak-awakening', 'Игра «Пробуждение саьрмака»', 652, 900),
      activity('maze', 'maze-chase', 'Игра «Погоня в лабиринте»', 860, 900),
      activity('pairs-2', 'matching-pairs', 'Игра «Совпадающие пары»', 1045, 817, 'available'),
      activity('shards', 'reality-shards', 'Игра «Осколки реальности»', 1214, 669),
      activity('match-up', 'match-up', 'Игра «Сопоставить»', 1244, 470),
      activity('quiz', 'final-quiz', 'Финальная викторина', 1121, 291),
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
