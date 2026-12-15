import { db } from '../db/database'

/**
 * Removes all records from every table in the app database. Use in
 * `beforeEach` so each test starts from an empty database.
 *
 * @returns A promise that resolves when all tables are empty.
 */
export async function resetDatabase(): Promise<void> {
  await Promise.all(db.tables.map((table) => table.clear()))
}
