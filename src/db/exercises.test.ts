import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { db } from './database'
import {
  addExercise,
  deleteExercise,
  getExercises,
  renameExercise,
} from './exercises'

describe('exercises', () => {
  beforeEach(resetDatabase)

  it('adds exercises with trimmed names and lists them by name', async () => {
    await addExercise(' Squat ')
    await addExercise('Bench press')

    const names = (await getExercises()).map((exercise) => exercise.name)

    expect(names).toEqual(['Bench press', 'Squat'])
  })

  it('rejects duplicate names with a readable error', async () => {
    await addExercise('Squat')

    await expect(addExercise('Squat')).rejects.toThrow(
      'An exercise named "Squat" already exists',
    )
  })

  it('rejects names that only differ in case, naming the existing one', async () => {
    await addExercise('Bench press')

    await expect(addExercise('bench PRESS')).rejects.toThrow(
      'An exercise named "Bench press" already exists',
    )
    expect(await db.exercises.count()).toBe(1)
  })

  it('lists exercises alphabetically regardless of case', async () => {
    await addExercise('Squat')
    await addExercise('bench press')
    await addExercise('Deadlift')

    const names = (await getExercises()).map((exercise) => exercise.name)

    expect(names).toEqual(['bench press', 'Deadlift', 'Squat'])
  })

  it('rejects empty names', async () => {
    await expect(addExercise('  ')).rejects.toThrow('Name must not be empty')
  })

  it('renames an exercise', async () => {
    const id = await addExercise('Squat')

    await renameExercise(id, 'Back squat')

    expect((await db.exercises.get(id))?.name).toBe('Back squat')
  })

  it('rejects renaming to a name that is already used', async () => {
    await addExercise('Squat')
    const id = await addExercise('Deadlift')

    await expect(renameExercise(id, 'Squat')).rejects.toThrow('already exists')
  })

  it('rejects renaming to a name that only differs in case', async () => {
    await addExercise('Squat')
    const id = await addExercise('Deadlift')

    await expect(renameExercise(id, 'SQUAT')).rejects.toThrow(
      'An exercise named "Squat" already exists',
    )
    expect((await db.exercises.get(id))?.name).toBe('Deadlift')
  })

  it('allows changing only the case of its own name', async () => {
    const id = await addExercise('bench press')

    await renameExercise(id, 'Bench press')

    expect((await db.exercises.get(id))?.name).toBe('Bench press')
  })

  it('rejects renaming an exercise that does not exist', async () => {
    await expect(renameExercise(999, 'Squat')).rejects.toThrow(
      'Exercise 999 does not exist',
    )
  })

  it('deletes an exercise and removes it from routines', async () => {
    const squat = await addExercise('Squat')
    const bench = await addExercise('Bench press')
    const routineId = await db.routines.add({
      name: 'Full body',
      exerciseIds: [squat, bench],
    })

    await deleteExercise(squat)

    expect(await db.exercises.get(squat)).toBeUndefined()
    expect((await db.routines.get(routineId))?.exerciseIds).toEqual([bench])
  })

  it('removes a deleted exercise from workouts it was added to', async () => {
    const squat = await addExercise('Squat')
    const row = await addExercise('Row')
    const workoutId = await db.workouts.add({
      date: '2026-12-01T18:00:00.000Z',
      addedExerciseIds: [squat, row],
    })

    await deleteExercise(squat)

    expect((await db.workouts.get(workoutId))?.addedExerciseIds).toEqual([row])
  })

  it('refuses to delete an exercise with logged sets', async () => {
    const squat = await addExercise('Squat')
    await db.sets.add({
      workoutId: 1,
      exerciseId: squat,
      reps: 5,
      weightKg: 100,
      order: 0,
    })

    await expect(deleteExercise(squat)).rejects.toThrow(
      'An exercise with logged sets cannot be deleted',
    )
    expect(await db.exercises.get(squat)).toBeDefined()
  })
})
