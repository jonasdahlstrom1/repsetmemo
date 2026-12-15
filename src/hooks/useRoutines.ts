import { useLiveQuery } from 'dexie-react-hooks'
import { getRoutine, getRoutines } from '../db/routines'
import type { Routine } from '../types/models'

/**
 * All routines, sorted by name. Updates automatically when routines
 * change.
 *
 * @returns The routines, or undefined while loading.
 */
export function useRoutines(): Routine[] | undefined {
  return useLiveQuery(getRoutines)
}

/**
 * One routine. Updates automatically when it changes.
 *
 * @param id - The routine id.
 * @returns The routine, null if it does not exist, or undefined while
 *   loading.
 */
export function useRoutine(id: number): Routine | null | undefined {
  return useLiveQuery(async () => (await getRoutine(id)) ?? null, [id])
}
