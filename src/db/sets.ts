import type { WorkoutSet } from '../types/models'
import { isValidReps, isValidWeightKg } from '../utils/setValues'
import { assertExercisesExist, assertWorkoutExists } from './assertExists'
import { db } from './database'

/**
 * Logs a set of an exercise in a workout. The set is placed after the
 * sets already logged for that exercise in that workout.
 *
 * @param workoutId - The workout id.
 * @param exerciseId - The exercise id.
 * @param reps - Number of repetitions, a positive integer.
 * @param weightKg - Weight in kilograms, zero or more.
 * @returns The id of the new set.
 * @throws Error if reps or weight is invalid, or the workout or exercise
 *   does not exist.
 */
export async function addSet(
  workoutId: number,
  exerciseId: number,
  reps: number,
  weightKg: number,
): Promise<number> {
  assertValidSetValues(reps, weightKg)
  return await db.transaction(
    'rw',
    db.sets,
    db.workouts,
    db.exercises,
    async () => {
      await assertWorkoutExists(workoutId)
      await assertExercisesExist([exerciseId])
      const order = await nextSetOrder(workoutId, exerciseId)
      return db.sets.add({ workoutId, exerciseId, reps, weightKg, order })
    },
  )
}

/**
 * Works out the position for a new set of an exercise in a workout. Uses
 * the highest existing position, not the number of sets, so positions stay
 * unique after a set has been deleted.
 *
 * @param workoutId - The workout id.
 * @param exerciseId - The exercise id.
 * @returns One more than the highest position, or 0 for the first set.
 */
async function nextSetOrder(
  workoutId: number,
  exerciseId: number,
): Promise<number> {
  const sets = await db.sets
    .where('[exerciseId+workoutId]')
    .equals([exerciseId, workoutId])
    .toArray()
  return sets.reduce((next, set) => Math.max(next, set.order + 1), 0)
}

/**
 * Changes the reps and weight of a logged set.
 *
 * @param id - The set id.
 * @param reps - Number of repetitions, a positive integer.
 * @param weightKg - Weight in kilograms, zero or more.
 * @returns A promise that resolves when the set is updated.
 * @throws Error if reps or weight is invalid, or the set does not exist.
 */
export async function updateSet(
  id: number,
  reps: number,
  weightKg: number,
): Promise<void> {
  assertValidSetValues(reps, weightKg)
  const updated = await db.sets.update(id, { reps, weightKg })
  if (updated === 0) {
    throw new Error(`Set ${id} does not exist`)
  }
}

/**
 * Deletes a logged set.
 *
 * @param id - The set id.
 * @returns A promise that resolves when the set is deleted.
 */
export function deleteSet(id: number): Promise<void> {
  return db.sets.delete(id)
}

/**
 * Lists all sets logged in a workout.
 *
 * @param workoutId - The workout id.
 * @returns The sets, in logging order within each exercise.
 */
export async function getSetsForWorkout(
  workoutId: number,
): Promise<WorkoutSet[]> {
  const sets = await db.sets.where('workoutId').equals(workoutId).toArray()
  return sets.sort((a, b) => a.order - b.order)
}

/**
 * Gets the sets of an exercise from the most recent workout in which it
 * was logged. Used to prefill a new workout for progressive overload.
 *
 * @param exerciseId - The exercise id.
 * @param excludeWorkoutId - A workout to skip, typically the current one.
 * @returns The sets in logging order, or an empty array if there are none.
 */
export async function getPreviousSets(
  exerciseId: number,
  excludeWorkoutId?: number,
): Promise<WorkoutSet[]> {
  const sets = await db.sets.where('exerciseId').equals(exerciseId).toArray()
  const workoutIds = [...new Set(sets.map((set) => set.workoutId))].filter(
    (workoutId) => workoutId !== excludeWorkoutId,
  )
  const latestWorkoutId = await findLatestWorkoutId(workoutIds)
  return sets
    .filter((set) => set.workoutId === latestWorkoutId)
    .sort((a, b) => a.order - b.order)
}

/**
 * Finds the workout with the latest date among the given ids.
 *
 * @param workoutIds - The workout ids to compare.
 * @returns The id of the latest workout, or undefined if none exist.
 */
async function findLatestWorkoutId(
  workoutIds: number[],
): Promise<number | undefined> {
  const workouts = await db.workouts.bulkGet(workoutIds)
  let latest: { id: number; date: string } | undefined
  for (const workout of workouts) {
    if (workout && (!latest || workout.date > latest.date)) {
      latest = workout
    }
  }
  return latest?.id
}

/**
 * Throws if reps or weight is outside the allowed range.
 *
 * @param reps - Number of repetitions.
 * @param weightKg - Weight in kilograms.
 * @throws Error describing the first invalid value.
 */
function assertValidSetValues(reps: number, weightKg: number): void {
  if (!isValidReps(reps)) {
    throw new Error('Reps must be a positive whole number')
  }
  if (!isValidWeightKg(weightKg)) {
    throw new Error('Weight must be zero or more kg')
  }
}

/** How much was logged in one workout. */
export interface WorkoutSetCount {
  /** Exercises with at least one logged set. */
  exerciseCount: number
  setCount: number
}

/**
 * Counts the logged sets and exercises of every workout, reading all sets
 * once instead of once per workout.
 *
 * @returns The counts by workout id; workouts without sets are missing.
 */
export async function getWorkoutSetCounts(): Promise<
  Map<number, WorkoutSetCount>
> {
  const exercisesByWorkout = new Map<number, Set<number>>()
  const counts = new Map<number, WorkoutSetCount>()
  await db.sets.each((set) => {
    const exercises = exercisesByWorkout.get(set.workoutId) ?? new Set()
    exercises.add(set.exerciseId)
    exercisesByWorkout.set(set.workoutId, exercises)
    const count = counts.get(set.workoutId)
    counts.set(set.workoutId, {
      exerciseCount: exercises.size,
      setCount: (count?.setCount ?? 0) + 1,
    })
  })
  return counts
}
