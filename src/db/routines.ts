import type { Routine } from '../types/models'
import { compareNames } from '../utils/compareNames'
import { normalizeName } from '../utils/normalizeName'
import { assertExercisesExist } from './assertExists'
import { db } from './database'

/**
 * Adds a routine.
 *
 * @param name - The routine name; surrounding whitespace is trimmed.
 * @param exerciseIds - Exercise ids in the order they are performed.
 * @returns The id of the new routine.
 * @throws Error if the name is empty or an exercise does not exist.
 */
export async function addRoutine(
  name: string,
  exerciseIds: number[] = [],
): Promise<number> {
  const normalized = normalizeName(name)
  return await db.transaction('rw', db.routines, db.exercises, async () => {
    await assertExercisesExist(exerciseIds)
    return db.routines.add({ name: normalized, exerciseIds })
  })
}

/**
 * Lists all routines.
 *
 * @returns The routines sorted alphabetically, ignoring case.
 */
export async function getRoutines(): Promise<Routine[]> {
  const routines = await db.routines.toArray()
  return routines.sort((a, b) => compareNames(a.name, b.name))
}

/**
 * Gets one routine.
 *
 * @param id - The routine id.
 * @returns The routine, or undefined if it does not exist.
 */
export function getRoutine(id: number): Promise<Routine | undefined> {
  return db.routines.get(id)
}

/**
 * Renames a routine.
 *
 * @param id - The routine id.
 * @param name - The new name; surrounding whitespace is trimmed.
 * @returns A promise that resolves when the routine is renamed.
 * @throws Error if the name is empty or the routine does not exist.
 */
export async function renameRoutine(id: number, name: string): Promise<void> {
  await updateRoutine(id, { name: normalizeName(name) })
}

/**
 * Replaces the exercises of a routine, e.g. after adding, removing or
 * reordering them.
 *
 * @param id - The routine id.
 * @param exerciseIds - Exercise ids in the order they are performed.
 * @returns A promise that resolves when the routine is updated.
 * @throws Error if the routine or an exercise does not exist.
 */
export async function setRoutineExercises(
  id: number,
  exerciseIds: number[],
): Promise<void> {
  await db.transaction('rw', db.routines, db.exercises, async () => {
    await assertExercisesExist(exerciseIds)
    await updateRoutine(id, { exerciseIds })
  })
}

/**
 * Deletes a routine. Workouts started from it are kept.
 *
 * @param id - The routine id.
 * @returns A promise that resolves when the routine is deleted.
 */
export function deleteRoutine(id: number): Promise<void> {
  return db.routines.delete(id)
}

/**
 * Applies changes to a routine that must exist.
 *
 * @param id - The routine id.
 * @param changes - The fields to change.
 * @returns A promise that resolves when the routine is updated.
 * @throws Error if the routine does not exist.
 */
async function updateRoutine(
  id: number,
  changes: Partial<Omit<Routine, 'id'>>,
): Promise<void> {
  const updated = await db.routines.update(id, changes)
  if (updated === 0) {
    throw new Error(`Routine ${id} does not exist`)
  }
}
