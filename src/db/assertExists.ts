import { db } from './database'

/**
 * Checks that every exercise id refers to a stored exercise. Call it inside
 * a transaction that includes `db.exercises`, so the exercises cannot be
 * deleted before the write that depends on them.
 *
 * @param exerciseIds - The exercise ids to check.
 * @returns A promise that resolves when all exercises exist.
 * @throws Error naming the first exercise id that does not exist.
 */
export async function assertExercisesExist(
  exerciseIds: number[],
): Promise<void> {
  const exercises = await db.exercises.bulkGet(exerciseIds)
  const missingIndex = exercises.findIndex((exercise) => !exercise)
  if (missingIndex !== -1) {
    throw new Error(`Exercise ${exerciseIds[missingIndex]} does not exist`)
  }
}

/**
 * Checks that a workout id refers to a stored workout. Call it inside a
 * transaction that includes `db.workouts`, so the workout cannot be deleted
 * before the write that depends on it.
 *
 * @param workoutId - The workout id to check.
 * @returns A promise that resolves when the workout exists.
 * @throws Error if the workout does not exist.
 */
export async function assertWorkoutExists(workoutId: number): Promise<void> {
  if (!(await db.workouts.get(workoutId))) {
    throw new Error(`Workout ${workoutId} does not exist`)
  }
}
