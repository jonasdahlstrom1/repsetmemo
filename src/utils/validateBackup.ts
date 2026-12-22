import type { Exercise, Routine, Workout, WorkoutSet } from '../types/models'
import { compareNames, isSameName } from './compareNames'
import { isValidReps, isValidWeightKg } from './setValues'

/** Identifies a RepSetMemo backup file. */
export const BACKUP_APP = 'repsetmemo'

/** Version of the backup file format (not the database schema). */
export const BACKUP_VERSION = 1

/**
 * The highest id a backup may contain. IndexedDB continues counting from
 * the highest id ever stored, even after a table is cleared, and refuses
 * new records at 2^53. A higher id could therefore block a table for good;
 * this limit is far above real use and leaves plenty of room to count on.
 */
export const MAX_BACKUP_ID = 1_000_000_000

/** The contents of a backup file. */
export interface BackupData {
  app: typeof BACKUP_APP
  version: typeof BACKUP_VERSION
  /** When the backup was made, as an ISO 8601 string. */
  exportedAt: string
  exercises: Exercise[]
  routines: Routine[]
  workouts: Workout[]
  sets: WorkoutSet[]
}

/** The outcome of validating a backup. */
export type BackupValidationResult =
  { ok: true; data: BackupData } | { ok: false; error: string }

/** Raised for the first problem found in a backup. */
class BackupError extends Error {}

type UnknownRecord = Record<string, unknown>

/**
 * Validates parsed backup JSON. Checks the format, every record, unique ids
 * and names, and that references between records point to existing records.
 * Unknown fields and links to deleted routines are dropped from the
 * returned data.
 *
 * @param input - The parsed JSON of a backup file.
 * @returns The cleaned backup data, or the first problem found.
 */
export function validateBackup(input: unknown): BackupValidationResult {
  try {
    const data = parseBackup(input)
    assertUniqueIds(data)
    assertUniqueExerciseNames(data.exercises)
    assertReferencesExist(data)
    return { ok: true, data: unlinkDeletedRoutines(data) }
  } catch (error) {
    if (error instanceof BackupError) {
      return { ok: false, error: error.message }
    }
    throw error
  }
}

/**
 * Parses the top level of a backup and every record in it.
 *
 * @param input - The parsed JSON.
 * @returns The backup with cleaned records.
 * @throws BackupError if the format or a record is invalid.
 */
function parseBackup(input: unknown): BackupData {
  const root = asRecord(input, 'Backup')
  if (root.app !== BACKUP_APP) {
    throw new BackupError('Not a RepSetMemo backup')
  }
  if (root.version !== BACKUP_VERSION) {
    throw new BackupError(
      typeof root.version === 'number'
        ? `Unsupported backup version: ${root.version}`
        : 'Unsupported backup version',
    )
  }
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: readDate(root, 'exportedAt', 'Backup'),
    exercises: readArray(root, 'exercises').map(parseExercise),
    routines: readArray(root, 'routines').map(parseRoutine),
    workouts: readArray(root, 'workouts').map(parseWorkout),
    sets: readArray(root, 'sets').map(parseSet),
  }
}

/**
 * Parses one exercise.
 *
 * @param value - The raw record.
 * @param index - Its position, for error messages.
 * @returns The cleaned exercise.
 */
function parseExercise(value: unknown, index: number): Exercise {
  const path = `exercises[${index}]`
  const record = asRecord(value, path)
  return {
    id: readId(record, 'id', path),
    name: readName(record, path),
  }
}

/**
 * Parses one routine.
 *
 * @param value - The raw record.
 * @param index - Its position, for error messages.
 * @returns The cleaned routine.
 */
function parseRoutine(value: unknown, index: number): Routine {
  const path = `routines[${index}]`
  const record = asRecord(value, path)
  return {
    id: readId(record, 'id', path),
    name: readName(record, path),
    exerciseIds: readIdList(record, 'exerciseIds', path),
  }
}

/**
 * Parses one workout.
 *
 * @param value - The raw record.
 * @param index - Its position, for error messages.
 * @returns The cleaned workout.
 */
function parseWorkout(value: unknown, index: number): Workout {
  const path = `workouts[${index}]`
  const record = asRecord(value, path)
  const workout: Workout = {
    id: readId(record, 'id', path),
    date: readDate(record, 'date', path),
  }
  if (record.routineId !== undefined) {
    workout.routineId = readId(record, 'routineId', path)
  }
  if (record.addedExerciseIds !== undefined) {
    workout.addedExerciseIds = readIdList(record, 'addedExerciseIds', path)
  }
  return workout
}

/**
 * Parses one set.
 *
 * @param value - The raw record.
 * @param index - Its position, for error messages.
 * @returns The cleaned set.
 */
function parseSet(value: unknown, index: number): WorkoutSet {
  const path = `sets[${index}]`
  const record = asRecord(value, path)
  if (!isValidReps(record.reps)) {
    throw new BackupError(`${path}.reps must be a positive whole number`)
  }
  if (!isValidWeightKg(record.weightKg)) {
    throw new BackupError(`${path}.weightKg must be zero or more`)
  }
  if (!Number.isInteger(record.order) || (record.order as number) < 0) {
    throw new BackupError(`${path}.order must be a whole number from 0`)
  }
  return {
    id: readId(record, 'id', path),
    workoutId: readId(record, 'workoutId', path),
    exerciseId: readId(record, 'exerciseId', path),
    reps: record.reps,
    weightKg: record.weightKg,
    order: record.order as number,
  }
}

/**
 * Checks that ids are unique within each table.
 *
 * @param data - The parsed backup.
 * @throws BackupError naming the first table with a duplicate id.
 */
function assertUniqueIds(data: BackupData): void {
  const tables = {
    exercises: data.exercises,
    routines: data.routines,
    workouts: data.workouts,
    sets: data.sets,
  }
  for (const [table, records] of Object.entries(tables)) {
    const ids = records.map((record) => record.id)
    if (new Set(ids).size !== ids.length) {
      throw new BackupError(`Duplicate id in ${table}`)
    }
  }
}

/**
 * Checks that no two exercises share a name, ignoring case, the same rule
 * the app uses when adding and renaming exercises.
 *
 * @param exercises - The parsed exercises.
 * @throws BackupError naming the duplicate.
 */
function assertUniqueExerciseNames(exercises: Exercise[]): void {
  // Sorted, names that count as the same end up next to each other
  const names = exercises.map(({ name }) => name).sort(compareNames)
  for (let i = 1; i < names.length; i++) {
    if (isSameName(names[i - 1], names[i])) {
      throw new BackupError(`Duplicate exercise name: "${names[i]}"`)
    }
  }
}

/**
 * Checks that routines, workouts and sets only refer to records in the
 * backup.
 * A workout's routineId may refer to a deleted routine, which is allowed
 * (see `unlinkDeletedRoutines`).
 *
 * @param data - The parsed backup.
 * @throws BackupError describing the first broken reference.
 */
function assertReferencesExist(data: BackupData): void {
  const exerciseIds = new Set(data.exercises.map((exercise) => exercise.id))
  const workoutIds = new Set(data.workouts.map((workout) => workout.id))
  for (const routine of data.routines) {
    const missing = routine.exerciseIds.find((id) => !exerciseIds.has(id))
    if (missing !== undefined) {
      throw new BackupError(
        `Routine ${routine.id} refers to missing exercise ${missing}`,
      )
    }
  }
  for (const workout of data.workouts) {
    const missing = workout.addedExerciseIds?.find((id) => !exerciseIds.has(id))
    if (missing !== undefined) {
      throw new BackupError(
        `Workout ${workout.id} refers to missing exercise ${missing}`,
      )
    }
  }
  for (const set of data.sets) {
    if (!workoutIds.has(set.workoutId)) {
      throw new BackupError(
        `Set ${set.id} refers to missing workout ${set.workoutId}`,
      )
    }
    if (!exerciseIds.has(set.exerciseId)) {
      throw new BackupError(
        `Set ${set.id} refers to missing exercise ${set.exerciseId}`,
      )
    }
  }
}

/**
 * Removes the routine from workouts whose routine is not in the backup. In
 * a new browser, ids are counted from the highest one restored, so a new
 * routine could otherwise get the deleted routine's id and take over its
 * old workouts.
 *
 * @param data - The parsed backup.
 * @returns The backup, where every routineId refers to a routine in it.
 */
function unlinkDeletedRoutines(data: BackupData): BackupData {
  const routineIds = new Set(data.routines.map((routine) => routine.id))
  const workouts = data.workouts.map((workout) => {
    const { routineId, ...unlinked } = workout
    return routineId === undefined || routineIds.has(routineId)
      ? workout
      : unlinked
  })
  return { ...data, workouts }
}

/**
 * Ensures a value is a plain object.
 *
 * @param value - The value to check.
 * @param path - Where the value is, for error messages.
 * @returns The value as a record.
 */
function asRecord(value: unknown, path: string): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new BackupError(`${path} must be an object`)
  }
  return value as UnknownRecord
}

/**
 * Reads a list field from the backup root.
 *
 * @param root - The backup root.
 * @param key - The field name.
 * @returns The list.
 */
function readArray(root: UnknownRecord, key: string): unknown[] {
  const value = root[key]
  if (!Array.isArray(value)) {
    throw new BackupError(`${key} must be a list`)
  }
  return value
}

/**
 * Reads an id field: a positive integer up to `MAX_BACKUP_ID`.
 *
 * @param record - The record.
 * @param key - The field name.
 * @param path - Where the record is, for error messages.
 * @returns The id.
 */
function readId(record: UnknownRecord, key: string, path: string): number {
  const value = record[key]
  if (!isPositiveInteger(value)) {
    throw new BackupError(`${path}.${key} must be a positive whole number`)
  }
  if (value > MAX_BACKUP_ID) {
    throw new BackupError(`${path}.${key} is too large`)
  }
  return value
}

/**
 * Reads a list of ids, e.g. a routine's exercises.
 *
 * @param record - The record.
 * @param key - The field name.
 * @param path - Where the record is, for error messages.
 * @returns A copy of the list.
 */
function readIdList(
  record: UnknownRecord,
  key: string,
  path: string,
): number[] {
  const value = record[key]
  if (!Array.isArray(value) || !value.every(isPositiveInteger)) {
    throw new BackupError(`${path}.${key} must be a list of ids`)
  }
  return [...value]
}

/**
 * Reads a non-empty, trimmed name field.
 *
 * @param record - The record.
 * @param path - Where the record is, for error messages.
 * @returns The trimmed name.
 */
function readName(record: UnknownRecord, path: string): string {
  const value = record.name
  if (typeof value !== 'string' || value.trim() === '') {
    throw new BackupError(`${path}.name must be a non-empty text`)
  }
  return value.trim()
}

/**
 * Reads an ISO 8601 date field and normalizes it.
 *
 * @param record - The record.
 * @param key - The field name.
 * @param path - Where the record is, for error messages.
 * @returns The date as an ISO string.
 */
function readDate(record: UnknownRecord, key: string, path: string): string {
  const value = record[key]
  const time = typeof value === 'string' ? Date.parse(value) : NaN
  if (Number.isNaN(time)) {
    throw new BackupError(`${path}.${key} must be a date`)
  }
  return new Date(time).toISOString()
}

/**
 * Checks for a positive integer.
 *
 * @param value - The value to check.
 * @returns True if value is an integer greater than zero.
 */
function isPositiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0
}
