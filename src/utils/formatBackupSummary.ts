import type { BackupData } from './validateBackup'

/**
 * Says what a backup contains, e.g. "3 exercises, 1 routine, 0 workouts
 * and 0 sets".
 *
 * @param data - The validated backup.
 * @returns The summary.
 */
export function formatBackupSummary(data: BackupData): string {
  const parts = [
    count(data.exercises.length, 'exercise'),
    count(data.routines.length, 'routine'),
    count(data.workouts.length, 'workout'),
  ]
  return `${parts.join(', ')} and ${count(data.sets.length, 'set')}`
}

/**
 * Formats a count with a singular or plural noun.
 *
 * @param value - The number.
 * @param noun - The singular noun.
 * @returns The text, e.g. "1 routine" or "2 routines".
 */
function count(value: number, noun: string): string {
  return `${value} ${noun}${value === 1 ? '' : 's'}`
}
