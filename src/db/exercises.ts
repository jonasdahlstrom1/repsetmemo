import Dexie from 'dexie'
import type { Exercise } from '../types/models'
import { normalizeName } from '../utils/normalizeName'
import { db } from './database'

/**
 * Adds an exercise.
 *
 * @param name - The exercise name; surrounding whitespace is trimmed.
 * @returns The id of the new exercise.
 * @throws Error if the name is empty or already used by another exercise.
 */
export async function addExercise(name: string): Promise<number> {
  const normalized = normalizeName(name)
  try {
    return await db.exercises.add({ name: normalized })
  } catch (error) {
    throw toDuplicateNameError(error, normalized)
  }
}

/**
 * Lists all exercises.
 *
 * @returns The exercises sorted by name.
 */
export function getExercises(): Promise<Exercise[]> {
  return db.exercises.orderBy('name').toArray()
}

/**
 * Renames an exercise.
 *
 * @param id - The exercise id.
 * @param name - The new name; surrounding whitespace is trimmed.
 * @returns A promise that resolves when the exercise is renamed.
 * @throws Error if the name is empty, already used or the exercise does not exist.
 */
export async function renameExercise(id: number, name: string): Promise<void> {
  const normalized = normalizeName(name)
  let updated: number
  try {
    updated = await db.exercises.update(id, { name: normalized })
  } catch (error) {
    throw toDuplicateNameError(error, normalized)
  }
  if (updated === 0) {
    throw new Error(`Exercise ${id} does not exist`)
  }
}

/**
 * Deletes an exercise and removes it from every routine. Exercises with
 * logged sets cannot be deleted, so workout history is never lost.
 *
 * @param id - The exercise id.
 * @returns A promise that resolves when the exercise is deleted.
 * @throws Error if the exercise has logged sets.
 */
export function deleteExercise(id: number): Promise<void> {
  return db.transaction('rw', db.exercises, db.routines, db.sets, async () => {
    const loggedSets = await db.sets.where('exerciseId').equals(id).count()
    if (loggedSets > 0) {
      throw new Error('An exercise with logged sets cannot be deleted')
    }
    await db.routines.toCollection().modify((routine) => {
      routine.exerciseIds = routine.exerciseIds.filter(
        (exerciseId) => exerciseId !== id,
      )
    })
    await db.exercises.delete(id)
  })
}

/**
 * Turns a unique-index violation into a readable error.
 *
 * @param error - The error thrown by Dexie.
 * @param name - The name that was written.
 * @returns A readable error for duplicates, otherwise the original error.
 */
function toDuplicateNameError(error: unknown, name: string): unknown {
  if (error instanceof Dexie.ConstraintError) {
    return new Error(`An exercise named "${name}" already exists`)
  }
  return error
}
