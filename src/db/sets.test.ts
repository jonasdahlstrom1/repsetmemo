import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { db } from './database'
import { addExercise } from './exercises'
import {
  addSet,
  deleteSet,
  getPreviousSets,
  getSetsForWorkout,
  getWorkoutSetCounts,
  updateSet,
} from './sets'
import { startWorkout } from './workouts'

let SQUAT = 0
let BENCH = 0

describe('sets', () => {
  beforeEach(async () => {
    await resetDatabase()
    SQUAT = await addExercise('Squat')
    BENCH = await addExercise('Bench press')
  })

  it('orders sets per exercise within a workout', async () => {
    const workoutId = await startWorkout()

    await addSet(workoutId, SQUAT, 5, 100)
    await addSet(workoutId, BENCH, 8, 60)
    await addSet(workoutId, SQUAT, 5, 105)

    const sets = await getSetsForWorkout(workoutId)
    const squatSets = sets.filter((set) => set.exerciseId === SQUAT)
    expect(squatSets.map((set) => [set.order, set.weightKg])).toEqual([
      [0, 100],
      [1, 105],
    ])
    expect(sets.find((set) => set.exerciseId === BENCH)?.order).toBe(0)
  })

  it.each([
    [0, 100, 'Reps must be a positive whole number'],
    [2.5, 100, 'Reps must be a positive whole number'],
    [5, -1, 'Weight must be zero or more kg'],
  ])('rejects reps %d and weight %d', async (reps, weightKg, message) => {
    const workoutId = await startWorkout()

    await expect(addSet(workoutId, SQUAT, reps, weightKg)).rejects.toThrow(
      message,
    )
    expect(await db.sets.count()).toBe(0)
  })

  it('accepts bodyweight sets with 0 kg', async () => {
    const workoutId = await startWorkout()

    await addSet(workoutId, SQUAT, 10, 0)

    expect((await getSetsForWorkout(workoutId))[0].weightKg).toBe(0)
  })

  it('updates reps and weight of a set', async () => {
    const workoutId = await startWorkout()
    const id = await addSet(workoutId, SQUAT, 5, 100)

    await updateSet(id, 6, 102.5)

    expect(await db.sets.get(id)).toMatchObject({ reps: 6, weightKg: 102.5 })
  })

  it('rejects invalid updates and missing sets', async () => {
    const workoutId = await startWorkout()
    const id = await addSet(workoutId, SQUAT, 5, 100)

    await expect(updateSet(id, 0, 100)).rejects.toThrow('Reps must be')
    await expect(updateSet(999, 5, 100)).rejects.toThrow(
      'Set 999 does not exist',
    )
  })

  it('keeps positions unique after a set is deleted', async () => {
    const workoutId = await startWorkout()
    const first = await addSet(workoutId, SQUAT, 5, 100)
    await addSet(workoutId, SQUAT, 5, 100)
    await addSet(workoutId, SQUAT, 5, 100)

    await deleteSet(first)
    await addSet(workoutId, SQUAT, 4, 100)

    const sets = await getSetsForWorkout(workoutId)
    expect(sets.map((set) => [set.order, set.reps])).toEqual([
      [1, 5],
      [2, 5],
      [3, 4],
    ])
  })

  it('rejects sets for a workout or exercise that does not exist', async () => {
    const workoutId = await startWorkout()

    await expect(addSet(999, SQUAT, 5, 100)).rejects.toThrow(
      'Workout 999 does not exist',
    )
    await expect(addSet(workoutId, 999, 5, 100)).rejects.toThrow(
      'Exercise 999 does not exist',
    )
    expect(await db.sets.count()).toBe(0)
  })

  it('deletes a set', async () => {
    const workoutId = await startWorkout()
    const id = await addSet(workoutId, SQUAT, 5, 100)

    await deleteSet(id)

    expect(await getSetsForWorkout(workoutId)).toEqual([])
  })

  describe('getPreviousSets', () => {
    it('returns the sets from the most recent workout with the exercise', async () => {
      const older = await startWorkout(undefined, new Date('2026-12-01'))
      const newer = await startWorkout(undefined, new Date('2026-12-08'))
      const benchOnly = await startWorkout(undefined, new Date('2026-12-10'))
      await addSet(older, SQUAT, 5, 90)
      await addSet(newer, SQUAT, 5, 100)
      await addSet(newer, SQUAT, 4, 100)
      await addSet(benchOnly, BENCH, 8, 60)

      const sets = await getPreviousSets(SQUAT)

      expect(sets.map((set) => [set.reps, set.weightKg])).toEqual([
        [5, 100],
        [4, 100],
      ])
    })

    it('skips the excluded workout', async () => {
      const previous = await startWorkout(undefined, new Date('2026-12-01'))
      const current = await startWorkout(undefined, new Date('2026-12-08'))
      await addSet(previous, SQUAT, 5, 100)
      await addSet(current, SQUAT, 5, 105)

      const sets = await getPreviousSets(SQUAT, current)

      expect(sets.map((set) => set.weightKg)).toEqual([100])
    })

    it('returns an empty array when the exercise has never been logged', async () => {
      expect(await getPreviousSets(SQUAT)).toEqual([])
    })
  })
})

describe('getWorkoutSetCounts', () => {
  beforeEach(resetDatabase)

  it('counts sets and exercises per workout', async () => {
    const squat = await addExercise('Squat')
    const bench = await addExercise('Bench press')
    const first = await startWorkout()
    const second = await startWorkout()
    const empty = await startWorkout()
    await addSet(first, squat, 5, 100)
    await addSet(first, squat, 5, 100)
    await addSet(first, bench, 8, 80)
    await addSet(second, bench, 8, 80)

    const counts = await getWorkoutSetCounts()

    expect(counts.get(first)).toEqual({ exerciseCount: 2, setCount: 3 })
    expect(counts.get(second)).toEqual({ exerciseCount: 1, setCount: 1 })
    expect(counts.has(empty)).toBe(false)
  })
})
