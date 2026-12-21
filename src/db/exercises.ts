import Dexie from 'dexie'
import type { Exercise } from '../types/models'
import { compareNames, isSameName } from '../utils/compareNames'
import { normalizeName } from '../utils/normalizeName'
import { db } from './database'

/**
 * Adds an exercise.
 *
 * @param name - The exercise name; surrounding whitespace is trimmed.
 * @returns The id of the new exercise.
 * @throws Error if the name is empty or another exercise already has the
 *   same name, ignoring case.
 */
export async function addExercise(name: string): Promise<number> {
  const normalized = normalizeName(name)
  try {
    return await db.transaction('rw', db.exercises, async () => {
      await assertNameAvailable(normalized)
      return db.exercises.add({ name: normalized })
    })
  } catch (error) {
    throw toDuplicateNameError(error, normalized)
  }
}

/**
 * Lists all exercises.
 *
 * @returns The exercises sorted alphabetically, ignoring case.
 */
export async function getExercises(): Promise<Exercise[]> {
  const exercises = await db.exercises.toArray()
  return exercises.sort((a, b) => compareNames(a.name, b.name))
}

/**
 * Renames an exercise. Changing only the case of its own name is allowed.
 *
 * @param id - The exercise id.
 * @param name - The new name; surrounding whitespace is trimmed.
 * @returns A promise that resolves when the exercise is renamed.
 * @throws Error if the name is empty, another exercise already has the
 *   same name (ignoring case), or the exercise does not exist.
 */
export async function renameExercise(id: number, name: string): Promise<void> {
  const normalized = normalizeName(name)
  let updated: number
  try {
    updated = await db.transaction('rw', db.exercises, async () => {
      await assertNameAvailable(normalized, id)
      return db.exercises.update(id, { name: normalized })
    })
  } catch (error) {
    throw toDuplicateNameError(error, normalized)
  }
  if (updated === 0) {
    throw new Error(`Exercise ${id} does not exist`)
  }
}

/**
 * Deletes an exercise and removes it from every routine and from the
 * exercises added to workouts. Exercises with
 * logged sets cannot be deleted, so workout history is never lost.
 *
 * @param id - The exercise id.
 * @returns A promise that resolves when the exercise is deleted.
 * @throws Error if the exercise has logged sets.
 */
export function deleteExercise(id: number): Promise<void> {
  return db.transaction(
    'rw',
    db.exercises,
    db.routines,
    db.workouts,
    db.sets,
    async () => {
      const loggedSets = await db.sets.where('exerciseId').equals(id).count()
      if (loggedSets > 0) {
        throw new Error('An exercise with logged sets cannot be deleted')
      }
      await db.routines.toCollection().modify((routine) => {
        routine.exerciseIds = routine.exerciseIds.filter(
          (exerciseId) => exerciseId !== id,
        )
      })
      await db.workouts
        .filter((workout) => workout.addedExerciseIds?.includes(id) ?? false)
        .modify((workout) => {
          workout.addedExerciseIds = workout.addedExerciseIds?.filter(
            (exerciseId) => exerciseId !== id,
          )
        })
      await db.exercises.delete(id)
    },
  )
}

/**
 * Throws if another exercise already has the name, ignoring case. Call it
 * inside a transaction on `db.exercises`, so no other write can add the
 * same name between the check and the write.
 *
 * @param name - The normalized name to check.
 * @param exceptId - An exercise to ignore, e.g. the one being renamed.
 * @returns A promise that resolves when the name is free.
 * @throws Error naming the existing exercise.
 */
async function assertNameAvailable(
  name: string,
  exceptId?: number,
): Promise<void> {
  const existing = await db.exercises
    .filter((exercise) => exercise.id !== exceptId)
    .and((exercise) => isSameName(exercise.name, name))
    .first()
  if (existing) {
    throw new Error(`An exercise named "${existing.name}" already exists`)
  }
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
