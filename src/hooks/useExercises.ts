import { getExercises } from '../db/exercises'
import type { Exercise } from '../types/models'
import { useDatabaseQuery } from './useDatabaseQuery'

/**
 * All exercises, sorted by name. Updates automatically when exercises
 * change.
 *
 * @returns The exercises, or undefined while loading.
 */
export function useExercises(): Exercise[] | undefined {
  return useDatabaseQuery(getExercises)
}
