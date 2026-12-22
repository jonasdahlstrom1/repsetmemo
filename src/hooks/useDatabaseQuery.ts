import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'

/**
 * Runs a database query and runs it again when its data changes. A failed
 * query is thrown while rendering, so the error page replaces the page.
 *
 * Use this instead of `useLiveQuery`, which ignores DatabaseClosedError.
 * Dexie also reports a database that could not be opened that way, so the
 * page would show "Loading…" forever.
 *
 * @param query - Reads from the database.
 * @param deps - The values the query depends on.
 * @returns The result, or undefined while loading.
 */
export function useDatabaseQuery<T>(
  query: () => Promise<T>,
  deps: unknown[] = [],
): T | undefined {
  return useLiveQuery(async () => {
    try {
      return await query()
    } catch (error) {
      // False for a temporary close, after which Dexie runs the query again
      if (db.hasFailed()) {
        throw new Error('The database could not be opened', { cause: error })
      }
      throw error
    }
  }, deps)
}
