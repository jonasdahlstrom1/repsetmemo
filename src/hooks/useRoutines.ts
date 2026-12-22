import { getRoutine, getRoutines } from '../db/routines'
import type { Routine } from '../types/models'
import { isRecordId } from '../utils/isRecordId'
import { useDatabaseQuery } from './useDatabaseQuery'

/**
 * All routines, sorted by name. Updates automatically when routines
 * change.
 *
 * @returns The routines, or undefined while loading.
 */
export function useRoutines(): Routine[] | undefined {
  return useDatabaseQuery(getRoutines)
}

/**
 * One routine. Updates automatically when it changes.
 *
 * @param id - The routine id, e.g. parsed from the URL.
 * @returns The routine, null if it does not exist or the id is not a
 *   valid id (such as NaN), or undefined while loading.
 */
export function useRoutine(id: number): Routine | null | undefined {
  return useDatabaseQuery(
    async () => (isRecordId(id) ? ((await getRoutine(id)) ?? null) : null),
    [id],
  )
}
