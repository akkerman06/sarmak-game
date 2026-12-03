import type { ActivityKind } from '@/shared/api'
import finalQuiz from '@/shared/assets/screens/location/activity-final-quiz@2x.webp'
import legend from '@/shared/assets/screens/location/activity-legend@2x.webp'
import matchUp from '@/shared/assets/screens/location/activity-match-up@2x.webp'
import matchingPairs from '@/shared/assets/screens/location/activity-matching-pairs@2x.webp'
import mazeChase from '@/shared/assets/screens/location/activity-maze-chase@2x.webp'
import realityShards from '@/shared/assets/screens/location/activity-reality-shards@2x.webp'
import sarmakAwakening from '@/shared/assets/screens/location/activity-sarmak-awakening@2x.webp'
import sarmakFlight from '@/shared/assets/screens/location/activity-sarmak-flight@2x.webp'

/** Значок занятия по его типу. Новый тип игры добавляется одной строкой. */
export const activityIcons: Record<ActivityKind, string> = {
  'matching-pairs': matchingPairs,
  'sarmak-awakening': sarmakAwakening,
  'sarmak-flight': sarmakFlight,
  'reality-shards': realityShards,
  'maze-chase': mazeChase,
  'match-up': matchUp,
  legend,
  'final-quiz': finalQuiz,
}
