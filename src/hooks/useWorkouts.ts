import { getWorkout, getWorkouts } from '../db/workouts'
import type { Workout } from '../types/models'
import { isRecordId } from '../utils/isRecordId'
import { useDatabaseQuery } from './useDatabaseQuery'

/**
 * All workouts, newest first. Updates automatically when workouts change.
 *
 * @returns The workouts, or undefined while loading.
 */
export function useWorkouts(): Workout[] | undefined {
  return useDatabaseQuery(getWorkouts)
}

/**
 * One workout. Updates automatically when it changes.
 *
 * @param id - The workout id, e.g. parsed from the URL.
 * @returns The workout, null if it does not exist or the id is not a
 *   valid id (such as NaN), or undefined while loading.
 */
export function useWorkout(id: number): Workout | null | undefined {
  return useDatabaseQuery(
    async () => (isRecordId(id) ? ((await getWorkout(id)) ?? null) : null),
    [id],
  )
}
