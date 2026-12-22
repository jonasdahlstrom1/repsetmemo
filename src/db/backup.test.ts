import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { exportAll, importAll } from './backup'
import { db } from './database'
import { addExercise, getExercises } from './exercises'
import { addRoutine, deleteRoutine } from './routines'
import { addSet } from './sets'
import { getWorkouts, startWorkout } from './workouts'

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

  it('rejects an id so large that no more records could be added', async () => {
    await seed()
    const backup = await exportAll()
    backup.exercises.push({ id: 2 ** 53, name: 'Row' })

    await expect(importAll(backup)).rejects.toThrow('id is too large')

    expect(await addExercise('Deadlift')).toBeGreaterThan(0)
  })

  it('does not link old workouts to a routine created after a restore', async () => {
    await addRoutine('Push')
    const deletedId = await addRoutine('Pull')
    await startWorkout(deletedId)
    await deleteRoutine(deletedId)
    const backup = await exportAll()
    // A new browser: unlike clearing, this also restarts the id counters
    await db.delete()
    await db.open()
    await importAll(backup)

    // The next routine gets the deleted routine's id
    expect(await addRoutine('Legs')).toBe(deletedId)

    expect((await getWorkouts())[0].routineId).toBeUndefined()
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
