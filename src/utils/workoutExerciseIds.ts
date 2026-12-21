import type { WorkoutSet } from '../types/models'

/**
 * Lists the exercises to show in a workout, each once: the routine's in
 * its order, then exercises with logged sets in the order they were first
 * logged, then exercises added during the workout.
 *
 * @param routineIds - The routine's exercise ids, or an empty list.
 * @param sets - The sets logged in the workout.
 * @param addedIds - Exercises added on the page, in the order added.
 * @returns The exercise ids, without duplicates.
 */
export function workoutExerciseIds(
  routineIds: readonly number[],
  sets: readonly WorkoutSet[],
  addedIds: readonly number[],
): number[] {
  const logged = [...sets]
    .sort((a, b) => a.id - b.id)
    .map((set) => set.exerciseId)
  return [...new Set([...routineIds, ...logged, ...addedIds])]
}
