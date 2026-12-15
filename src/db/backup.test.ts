import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { exportAll, importAll } from './backup'
import { db } from './database'
import { addExercise, getExercises } from './exercises'
import { addRoutine } from './routines'
import { addSet } from './sets'
import { startWorkout } from './workouts'

/**
 * Fills the database with one of each record.
 *
 * @returns A promise that resolves when the data is written.
 */
async function seed(): Promise<void> {
  const squat = await addExercise('Squat')
  const routineId = await addRoutine('Legs', [squat])
  const workoutId = await startWorkout(
    routineId,
    new Date('2026-12-01T18:00:00Z'),
  )
  await addSet(workoutId, squat, 5, 100)
}

describe('backup', () => {
  beforeEach(resetDatabase)

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('exports every table with format metadata', async () => {
    await seed()

    const backup = await exportAll(new Date('2026-12-15T12:00:00Z'))

    expect(backup).toMatchObject({
      app: 'repsetmemo',
      version: 1,
      exportedAt: '2026-12-15T12:00:00.000Z',
      exercises: [{ name: 'Squat' }],
      routines: [{ name: 'Legs' }],
      workouts: [{ date: '2026-12-01T18:00:00.000Z' }],
      sets: [{ reps: 5, weightKg: 100, order: 0 }],
    })
  })

  it('restores an export after the data is cleared, ids included', async () => {
    await seed()
    const backup = await exportAll()
    await resetDatabase()

    await importAll(JSON.parse(JSON.stringify(backup)))

    const restored = await exportAll(new Date(backup.exportedAt))
    expect(restored).toEqual(backup)
  })

  it('replaces existing data instead of merging', async () => {
    await seed()
    const backup = await exportAll()
    await addExercise('Deadlift')

    await importAll(backup)

    expect((await getExercises()).map((exercise) => exercise.name)).toEqual([
      'Squat',
    ])
  })

  it('rejects an invalid backup without changing data', async () => {
    await seed()
    const before = await exportAll()

    await expect(importAll({ app: 'other' })).rejects.toThrow(
      'Invalid backup: Not a RepSetMemo backup',
    )
    expect(await exportAll(new Date(before.exportedAt))).toEqual(before)
  })

  it('rolls back everything when writing fails halfway', async () => {
    await seed()
    const before = await exportAll()
    vi.spyOn(db.sets, 'bulkAdd').mockRejectedValueOnce(new Error('Disk full'))

    await expect(importAll(before)).rejects.toThrow('Disk full')
    vi.restoreAllMocks()

    expect(await exportAll(new Date(before.exportedAt))).toEqual(before)
  })
})
