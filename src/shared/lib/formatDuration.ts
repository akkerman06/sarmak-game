interface FormatDurationOptions {
  /** Дополнять минуты нулём: «04:05». Без дополнения выходит «4:05». */
  padMinutes?: boolean
}

/** Форматирует длительность как ММ:СС, например 245000 мс → «04:05». */
export function formatDuration(
  durationMs: number,
  { padMinutes = true }: FormatDurationOptions = {},
): string {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000))
  const minutes = String(Math.floor(totalSeconds / 60))
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${padMinutes ? minutes.padStart(2, '0') : minutes}:${seconds}`
}
