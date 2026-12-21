import type { Routine } from '../types/models'
import { compareNames } from '../utils/compareNames'
import { moveItem } from '../utils/moveItem'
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
 * Adds an exercise at the end of a routine. The current list is read
 * inside the transaction, so changes made at the same time are kept.
 *
 * @param id - The routine id.
 * @param exerciseId - The exercise to add.
 * @returns A promise that resolves when the exercise is added.
 * @throws Error if the routine or the exercise does not exist, or the
 *   exercise is already in the routine.
 */
export async function addRoutineExercise(
  id: number,
  exerciseId: number,
): Promise<void> {
  await changeRoutineExercises(id, (exerciseIds) => {
    if (exerciseIds.includes(exerciseId)) {
      throw new Error('This exercise is already in the routine')
    }
    return [...exerciseIds, exerciseId]
  })
}

/**
 * Moves an exercise one or more steps within a routine, based on the
 * current order inside the transaction. Moving past the start or end
 * changes nothing.
 *
 * @param id - The routine id.
 * @param exerciseId - The exercise to move.
 * @param offset - How far to move it: -1 for one step up, 1 for down.
 * @returns A promise that resolves when the exercise is moved.
 * @throws Error if the routine does not exist or the exercise is not in it.
 */
export async function moveRoutineExercise(
  id: number,
  exerciseId: number,
  offset: number,
): Promise<void> {
  await changeRoutineExercises(id, (exerciseIds) => {
    const index = exerciseIds.indexOf(exerciseId)
    if (index === -1) {
      throw new Error('This exercise is not in the routine')
    }
    return moveItem(exerciseIds, index, offset)
  })
}

/**
 * Removes an exercise from a routine. Removing one that is not in it
 * changes nothing, so a repeated tap is harmless.
 *
 * @param id - The routine id.
 * @param exerciseId - The exercise to remove.
 * @returns A promise that resolves when the exercise is removed.
 * @throws Error if the routine does not exist.
 */
export async function removeRoutineExercise(
  id: number,
  exerciseId: number,
): Promise<void> {
  await changeRoutineExercises(id, (exerciseIds) =>
    exerciseIds.filter((existing) => existing !== exerciseId),
  )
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
 * Reads a routine's exercises, changes them and saves the result in one
 * transaction, so the change is always based on the stored order.
 *
 * @param id - The routine id.
 * @param change - Returns the new exercise ids from the current ones; may
 *   throw to cancel the change.
 * @returns A promise that resolves when the routine is updated.
 * @throws Error if the routine or an exercise does not exist, or if
 *   `change` throws.
 */
async function changeRoutineExercises(
  id: number,
  change: (exerciseIds: number[]) => number[],
): Promise<void> {
  await db.transaction('rw', db.routines, db.exercises, async () => {
    const routine = await db.routines.get(id)
    if (!routine) {
      throw new Error(`Routine ${id} does not exist`)
    }
    const exerciseIds = change(routine.exerciseIds)
    await assertExercisesExist(exerciseIds)
    await updateRoutine(id, { exerciseIds })
  })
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
