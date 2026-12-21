import type { Workout } from '../types/models'
import { assertExercisesExist, assertWorkoutExists } from './assertExists'
import { db } from './database'

/**
 * Starts a new workout.
 *
 * @param routineId - The routine the workout follows, if any.
 * @param date - When the workout starts. Defaults to now.
 * @returns The id of the new workout.
 */
export function startWorkout(
  routineId?: number,
  date: Date = new Date(),
): Promise<number> {
  return db.workouts.add({ date: date.toISOString(), routineId })
}

/**
 * Lists all workouts.
 *
 * @returns The workouts, newest first.
 */
export function getWorkouts(): Promise<Workout[]> {
  return db.workouts.orderBy('date').reverse().toArray()
}

/**
 * Gets one workout.
 *
 * @param id - The workout id.
 * @returns The workout, or undefined if it does not exist.
 */
export function getWorkout(id: number): Promise<Workout | undefined> {
  return db.workouts.get(id)
}

/**
 * Deletes a workout together with all of its sets.
 *
 * @param id - The workout id.
 * @returns A promise that resolves when the workout and its sets are deleted.
 */
export function deleteWorkout(id: number): Promise<void> {
  return db.transaction('rw', db.workouts, db.sets, async () => {
    await db.sets.where('workoutId').equals(id).delete()
    await db.workouts.delete(id)
  })
}

/**
 * Adds an exercise to a workout beyond its routine, so it is shown before
 * any set is logged. The current list is read inside the transaction, so
 * changes made at the same time are kept. Adding one that is already
 * there changes nothing.
 *
 * @param id - The workout id.
 * @param exerciseId - The exercise to add.
 * @returns A promise that resolves when the exercise is added.
 * @throws Error if the workout or the exercise does not exist.
 */
export function addWorkoutExercise(
  id: number,
  exerciseId: number,
): Promise<void> {
  return db.transaction('rw', db.workouts, db.exercises, async () => {
    await assertWorkoutExists(id)
    await assertExercisesExist([exerciseId])
    await db.workouts
      .where('id')
      .equals(id)
      .modify((workout) => {
        const ids = workout.addedExerciseIds ?? []
        if (!ids.includes(exerciseId)) {
          workout.addedExerciseIds = [...ids, exerciseId]
        }
      })
  })
}
