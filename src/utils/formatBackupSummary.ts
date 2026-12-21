import { formatCount } from './formatCount'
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
    formatCount(data.exercises.length, 'exercise'),
    formatCount(data.routines.length, 'routine'),
    formatCount(data.workouts.length, 'workout'),
  ]
  return `${parts.join(', ')} and ${formatCount(data.sets.length, 'set')}`
}
