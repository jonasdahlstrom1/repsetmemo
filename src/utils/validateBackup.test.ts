import { describe, expect, it } from 'vitest'
import {
  MAX_BACKUP_ID,
  validateBackup,
  type BackupData,
} from './validateBackup'

/**
 * Builds a valid backup that tests can break one field at a time.
 *
 * @returns A fresh, valid backup object.
 */
function validBackup(): BackupData {
  return {
    app: 'repsetmemo',
    version: 1,
    exportedAt: '2026-12-15T12:00:00.000Z',
    exercises: [
      { id: 1, name: 'Squat' },
      { id: 2, name: 'Bench press' },
    ],
    routines: [{ id: 1, name: 'Full body', exerciseIds: [1, 2] }],
    workouts: [
      { id: 1, date: '2026-12-01T18:00:00.000Z', routineId: 1 },
      { id: 2, date: '2026-12-08T18:00:00.000Z', addedExerciseIds: [1] },
    ],
    sets: [
      { id: 1, workoutId: 1, exerciseId: 1, reps: 5, weightKg: 100, order: 0 },
      { id: 2, workoutId: 2, exerciseId: 2, reps: 8, weightKg: 0, order: 0 },
    ],
  }
}

/**
 * Validates and returns the error message, failing if validation passed.
 *
 * @param input - The backup to validate.
 * @returns The error message.
 */
function errorOf(input: unknown): string {
  const result = validateBackup(input)
  if (result.ok) {
    throw new Error('Expected validation to fail')
  }
  return result.error
}

describe('validateBackup', () => {
  it('accepts a valid backup', () => {
    expect(validateBackup(validBackup())).toEqual({
      ok: true,
      data: validBackup(),
    })
  })

  it('unlinks a workout from a routine that was deleted', () => {
    const backup = validBackup()
    backup.routines = []

    const result = validateBackup(backup)

    expect(result.ok && result.data.workouts[0]).toEqual({
      id: 1,
      date: '2026-12-01T18:00:00.000Z',
    })
  })

  it('accepts the highest allowed id but not a higher one', () => {
    const backup = validBackup()
    backup.sets[0].id = MAX_BACKUP_ID
    expect(validateBackup(backup).ok).toBe(true)

    backup.sets[0].id = MAX_BACKUP_ID + 1
    expect(errorOf(backup)).toBe('sets[0].id is too large')
  })

  it('drops unknown fields and trims names', () => {
    const backup = {
      ...validBackup(),
      extra: true,
      exercises: [
        { id: 1, name: ' Squat ', note: 'x' },
        { id: 2, name: 'Bench press' },
      ],
    }

    const result = validateBackup(backup)

    expect(result.ok && result.data.exercises[0]).toEqual({
      id: 1,
      name: 'Squat',
    })
    expect(result.ok && 'extra' in result.data).toBe(false)
  })

  it.each([
    [null, 'Backup must be an object'],
    [[], 'Backup must be an object'],
    [{ ...validBackup(), app: 'other' }, 'Not a RepSetMemo backup'],
    [{ ...validBackup(), version: 2 }, 'Unsupported backup version: 2'],
    [
      // An object that cannot be turned into text
      { ...validBackup(), version: { toString: 1, valueOf: 1 } },
      'Unsupported backup version',
    ],
    [
      { ...validBackup(), exportedAt: 'soon' },
      'Backup.exportedAt must be a date',
    ],
    [{ ...validBackup(), sets: undefined }, 'sets must be a list'],
  ])('rejects an invalid top level (%#)', (input, message) => {
    expect(errorOf(input)).toBe(message)
  })

  it.each([
    ['exercises', { id: 0, name: 'Squat' }, 'exercises[0].id must be'],
    ['exercises', { id: 1, name: ' ' }, 'exercises[0].name must be'],
    ['routines', { id: 1, name: 'A', exerciseIds: [1.5] }, 'exerciseIds'],
    ['workouts', { id: 1, date: 'x' }, 'workouts[0].date must be a date'],
    ['workouts', { id: 1, date: '2026-12-01', routineId: -1 }, 'routineId'],
    [
      'workouts',
      { id: 1, date: '2026-12-01', addedExerciseIds: [0] },
      'workouts[0].addedExerciseIds must be a list of ids',
    ],
  ] as const)('rejects an invalid record in %s', (table, record, message) => {
    const backup = validBackup()
    ;(backup[table] as unknown[])[0] = record

    expect(errorOf(backup)).toContain(message)
  })

  it.each([
    [{ reps: 0 }, 'sets[0].reps must be a positive whole number'],
    [{ weightKg: -5 }, 'sets[0].weightKg must be zero or more'],
    [{ order: -1 }, 'sets[0].order must be a whole number from 0'],
    [{ workoutId: '1' }, 'sets[0].workoutId must be a positive whole number'],
  ])('rejects an invalid set %j', (change, message) => {
    const backup = validBackup()
    backup.sets[0] = { ...backup.sets[0], ...change } as BackupData['sets'][0]

    expect(errorOf(backup)).toBe(message)
  })

  it('rejects duplicate ids', () => {
    const backup = validBackup()
    backup.workouts[1].id = 1

    expect(errorOf(backup)).toBe('Duplicate id in workouts')
  })

  it('rejects duplicate exercise names', () => {
    const backup = validBackup()
    backup.exercises[1].name = 'Squat'

    expect(errorOf(backup)).toBe('Duplicate exercise name: "Squat"')
  })

  it('rejects exercise names that only differ in case', () => {
    const backup = validBackup()
    backup.exercises[1].name = 'SQUAT'

    expect(errorOf(backup)).toMatch(
      /^Duplicate exercise name: "(Squat|SQUAT)"$/,
    )
  })

  it('accepts exercise names that differ in accents', () => {
    const backup = validBackup()
    backup.exercises[0].name = 'Cafe squat'
    backup.exercises[1].name = 'Café squat'

    expect(validateBackup(backup).ok).toBe(true)
  })

  it.each([
    [
      (backup: BackupData) => (backup.routines[0].exerciseIds = [1, 9]),
      'Routine 1 refers to missing exercise 9',
    ],
    [
      (backup: BackupData) => (backup.workouts[1].addedExerciseIds = [9]),
      'Workout 2 refers to missing exercise 9',
    ],
    [
      (backup: BackupData) => (backup.sets[0].workoutId = 9),
      'Set 1 refers to missing workout 9',
    ],
    [
      (backup: BackupData) => (backup.sets[0].exerciseId = 9),
      'Set 1 refers to missing exercise 9',
    ],
  ])('rejects broken references (%#)', (breakBackup, message) => {
    const backup = validBackup()
    breakBackup(backup)

    expect(errorOf(backup)).toBe(message)
  })
})
