import {
  getPreviousSets,
  getSetsForWorkout,
  getWorkoutSetCounts,
} from '../db/sets'
import type { WorkoutSet, WorkoutSetCount } from '../types/models'
import { isRecordId } from '../utils/isRecordId'
import { useDatabaseQuery } from './useDatabaseQuery'

/**
 * The sets logged in a workout. Updates automatically when sets are
 * logged, changed or deleted.
 *
 * @param workoutId - The workout id, e.g. parsed from the URL.
 * @returns The sets in logging order within each exercise (empty if the
 *   id is not a valid id), or undefined while loading.
 */
export function useWorkoutSets(workoutId: number): WorkoutSet[] | undefined {
  return useDatabaseQuery(
    async () => (isRecordId(workoutId) ? getSetsForWorkout(workoutId) : []),
    [workoutId],
  )
}

/**
 * The sets of an exercise from the most recent earlier workout, used to
 * prefill the current workout.
 *
 * @param exerciseId - The exercise id.
 * @param currentWorkoutId - The workout being logged, which is skipped.
 * @returns The previous sets (empty if there are none or the exercise id
 *   is not a valid id), or undefined while loading.
 */
export function usePreviousSets(
  exerciseId: number,
  currentWorkoutId: number,
): WorkoutSet[] | undefined {
  return useDatabaseQuery(
    async () =>
      isRecordId(exerciseId)
        ? getPreviousSets(exerciseId, currentWorkoutId)
        : [],
    [exerciseId, currentWorkoutId],
  )
}

/**
 * Live counts of logged sets and exercises for every workout.
 *
 * @returns The counts by workout id, or undefined while loading.
 */
export function useWorkoutSetCounts():
  Map<number, WorkoutSetCount> | undefined {
  return useDatabaseQuery(getWorkoutSetCounts)
}
