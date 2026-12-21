import type { WorkoutSetCount } from '../db/sets'
import type { Routine, Workout } from '../types/models'
import { formatExerciseCount } from './formatExerciseCount'

/**
 * Names a workout after the routine it was started from.
 *
 * @param workout - The workout.
 * @param routine - Its routine, or null/undefined if none was found.
 * @returns The routine name, "Empty workout" or "Deleted routine".
 */
export function workoutTitle(
  workout: Workout,
  routine: Routine | null | undefined,
): string {
  if (routine) {
    return routine.name
  }
  return workout.routineId === undefined ? 'Empty workout' : 'Deleted routine'
}

/**
 * Summarizes what was logged in a workout, e.g. "2 exercises · 6 sets".
 *
 * @param count - The workout's counts, if it has any sets.
 * @returns The summary, or "No sets logged".
 */
export function formatSetCount(count: WorkoutSetCount | undefined): string {
  if (!count) {
    return 'No sets logged'
  }
  const sets = count.setCount === 1 ? '1 set' : `${count.setCount} sets`
  return `${formatExerciseCount(count.exerciseCount)} · ${sets}`
}
