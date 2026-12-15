import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { db } from './database'
import {
  deleteWorkout,
  getWorkout,
  getWorkouts,
  startWorkout,
} from './workouts'

describe('workouts', () => {
  beforeEach(resetDatabase)

  it('starts a workout with an ISO date and an optional routine', async () => {
    const date = new Date('2026-12-01T18:00:00.000Z')

    const id = await startWorkout(7, date)

    expect(await getWorkout(id)).toEqual({
      id,
      date: '2026-12-01T18:00:00.000Z',
      routineId: 7,
    })
  })

  it('defaults the date to now', async () => {
    const before = Date.now()

    const id = await startWorkout()

    const date = Date.parse((await getWorkout(id))!.date)
    expect(date).toBeGreaterThanOrEqual(before)
    expect(date).toBeLessThanOrEqual(Date.now())
  })

  it('lists workouts newest first', async () => {
    await startWorkout(undefined, new Date('2026-12-01T18:00:00Z'))
    await startWorkout(undefined, new Date('2026-12-08T18:00:00Z'))
    await startWorkout(undefined, new Date('2026-12-04T18:00:00Z'))

    const dates = (await getWorkouts()).map((workout) => workout.date)

    expect(dates).toEqual([
      '2026-12-08T18:00:00.000Z',
      '2026-12-04T18:00:00.000Z',
      '2026-12-01T18:00:00.000Z',
    ])
  })

  it('deletes a workout and only its own sets', async () => {
    const workoutId = await startWorkout()
    const otherWorkoutId = await startWorkout()
    const set = { exerciseId: 1, reps: 5, weightKg: 100, order: 0 }
    await db.sets.add({ ...set, workoutId })
    await db.sets.add({ ...set, workoutId: otherWorkoutId })

    await deleteWorkout(workoutId)

    expect(await getWorkout(workoutId)).toBeUndefined()
    expect(await db.sets.where('workoutId').equals(workoutId).count()).toBe(0)
    expect(
      await db.sets.where('workoutId').equals(otherWorkoutId).count(),
    ).toBe(1)
  })
})
