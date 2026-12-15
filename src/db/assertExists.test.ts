import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { assertExercisesExist, assertWorkoutExists } from './assertExists'
import { addExercise } from './exercises'
import { startWorkout } from './workouts'

describe('assertExists', () => {
  beforeEach(resetDatabase)

  it('accepts exercises that exist, and an empty list', async () => {
    const squat = await addExercise('Squat')

    await expect(assertExercisesExist([squat, squat])).resolves.toBeUndefined()
    await expect(assertExercisesExist([])).resolves.toBeUndefined()
  })

  it('names the first exercise that does not exist', async () => {
    const squat = await addExercise('Squat')

    await expect(assertExercisesExist([squat, 998, 999])).rejects.toThrow(
      'Exercise 998 does not exist',
    )
  })

  it('checks that a workout exists', async () => {
    const workoutId = await startWorkout()

    await expect(assertWorkoutExists(workoutId)).resolves.toBeUndefined()
    await expect(assertWorkoutExists(999)).rejects.toThrow(
      'Workout 999 does not exist',
    )
  })
})
