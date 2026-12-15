import { useLiveQuery } from 'dexie-react-hooks'
import { getExercises } from '../db/exercises'
import type { Exercise } from '../types/models'

/**
 * All exercises, sorted by name. Updates automatically when exercises
 * change.
 *
 * @returns The exercises, or undefined while loading.
 */
export function useExercises(): Exercise[] | undefined {
  return useLiveQuery(getExercises)
}
