import {
  BACKUP_APP,
  BACKUP_VERSION,
  validateBackup,
  type BackupData,
} from '../utils/validateBackup'
import { db } from './database'

/**
 * Reads all data into a backup object that can be saved as JSON.
 *
 * @param now - The export time to record. Defaults to now.
 * @returns A consistent snapshot of every table.
 */
export function exportAll(now: Date = new Date()): Promise<BackupData> {
  return db.transaction('r', db.tables, async () => ({
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    exercises: await db.exercises.toArray(),
    routines: await db.routines.toArray(),
    workouts: await db.workouts.toArray(),
    sets: await db.sets.toArray(),
  }))
}

/**
 * Replaces all data with the contents of a backup. The backup is validated
 * first, and the replacement runs in one transaction: the import either
 * succeeds fully or changes nothing.
 *
 * @param input - The parsed JSON of a backup file.
 * @returns A promise that resolves when the data is replaced.
 * @throws Error if the backup is invalid or writing fails.
 */
export async function importAll(input: unknown): Promise<void> {
  const result = validateBackup(input)
  if (!result.ok) {
    throw new Error(`Invalid backup: ${result.error}`)
  }
  const { exercises, routines, workouts, sets } = result.data
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()))
    await db.exercises.bulkAdd(exercises)
    await db.routines.bulkAdd(routines)
    await db.workouts.bulkAdd(workouts)
    await db.sets.bulkAdd(sets)
  })
}
