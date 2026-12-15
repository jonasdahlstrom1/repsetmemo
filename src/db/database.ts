import Dexie, { type EntityTable } from 'dexie'
import type { Exercise, Routine, Workout, WorkoutSet } from '../types/models'

/**
 * Schema version 1. Do not change the schema or bump the version without
 * asking first: changes require a new `version()` with a migration.
 */
const SCHEMA_V1 = {
  exercises: '++id, &name',
  routines: '++id, name',
  workouts: '++id, date, routineId',
  sets: '++id, workoutId, exerciseId, [exerciseId+workoutId]',
}

/** The RepSetMemo database with one typed table per entity. */
export type RepSetMemoDatabase = Dexie & {
  exercises: EntityTable<Exercise, 'id'>
  routines: EntityTable<Routine, 'id'>
  workouts: EntityTable<Workout, 'id'>
  sets: EntityTable<WorkoutSet, 'id'>
}

/**
 * Creates a database instance with the current schema.
 *
 * @param name - The IndexedDB database name.
 * @returns A database instance (opened lazily on first use).
 */
export function createDatabase(name: string): RepSetMemoDatabase {
  const database = new Dexie(name) as RepSetMemoDatabase
  database.version(1).stores(SCHEMA_V1)
  return database
}

/** The app's single database instance. */
export const db = createDatabase('repsetmemo')
