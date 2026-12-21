import type { WorkoutSet } from '../types/models'

/** Reps and weight to prefill a new set with. */
export interface SetPrefill {
  reps: number
  weightKg: number
}

/**
 * Picks the values to prefill the next set with: the matching set from the
 * previous workout, otherwise the last set logged now, otherwise the last
 * set from the previous workout.
 *
 * @param previous - The exercise's sets from the previous workout, in order.
 * @param logged - The exercise's sets logged in this workout, in order.
 * @returns The values, or undefined when there is nothing to go by.
 */
export function prefillSet(
  previous: readonly WorkoutSet[],
  logged: readonly WorkoutSet[],
): SetPrefill | undefined {
  const source = previous[logged.length] ?? logged.at(-1) ?? previous.at(-1)
  return source && { reps: source.reps, weightKg: source.weightKg }
}
