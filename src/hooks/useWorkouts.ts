import { useLiveQuery } from 'dexie-react-hooks'
import { getWorkout, getWorkouts } from '../db/workouts'
import type { Workout } from '../types/models'

/**
 * All workouts, newest first. Updates automatically when workouts change.
 *
 * @returns The workouts, or undefined while loading.
 */
export function useWorkouts(): Workout[] | undefined {
  return useLiveQuery(getWorkouts)
}

/**
 * One workout. Updates automatically when it changes.
 *
 * @param id - The workout id.
 * @returns The workout, null if it does not exist, or undefined while
 *   loading.
 */
export function useWorkout(id: number): Workout | null | undefined {
  return useLiveQuery(async () => (await getWorkout(id)) ?? null, [id])
}
