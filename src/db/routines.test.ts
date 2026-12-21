import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import { db } from './database'
import { addExercise } from './exercises'
import {
  addRoutine,
  deleteRoutine,
  getRoutine,
  getRoutines,
  renameRoutine,
  setRoutineExercises,
} from './routines'

describe('routines', () => {
  let squat = 0
  let bench = 0
  let press = 0

  beforeEach(async () => {
    await resetDatabase()
    squat = await addExercise('Squat')
    bench = await addExercise('Bench press')
    press = await addExercise('Overhead press')
  })

  it('adds routines and lists them by name', async () => {
    await addRoutine('Upper body')
    await addRoutine(' Lower body ', [press, squat])

    const routines = await getRoutines()

    expect(routines.map((routine) => routine.name)).toEqual([
      'Lower body',
      'Upper body',
    ])
    expect(routines[0].exerciseIds).toEqual([press, squat])
    expect(routines[1].exerciseIds).toEqual([])
  })

  it('lists routines alphabetically regardless of case', async () => {
    await addRoutine('Push')
    await addRoutine('legs')
    await addRoutine('Arms')

    const routines = await getRoutines()

    expect(routines.map((routine) => routine.name)).toEqual([
      'Arms',
      'legs',
      'Push',
    ])
  })

  it('gets one routine by id', async () => {
    const id = await addRoutine('Push')

    expect((await getRoutine(id))?.name).toBe('Push')
    expect(await getRoutine(999)).toBeUndefined()
  })

  it('renames a routine', async () => {
    const id = await addRoutine('Push')

    await renameRoutine(id, 'Push day')

    expect((await getRoutine(id))?.name).toBe('Push day')
  })

  it('replaces the exercises in the given order', async () => {
    const id = await addRoutine('Push', [squat, bench])

    await setRoutineExercises(id, [bench, squat, press])

    expect((await getRoutine(id))?.exerciseIds).toEqual([bench, squat, press])
  })

  it('rejects updates to a routine that does not exist', async () => {
    await expect(renameRoutine(999, 'Push')).rejects.toThrow(
      'Routine 999 does not exist',
    )
    await expect(setRoutineExercises(999, [])).rejects.toThrow(
      'Routine 999 does not exist',
    )
  })

  it('rejects exercises that do not exist and changes nothing', async () => {
    await expect(addRoutine('Push', [squat, 999])).rejects.toThrow(
      'Exercise 999 does not exist',
    )
    expect(await db.routines.count()).toBe(0)

    const id = await addRoutine('Legs', [squat])
    await expect(setRoutineExercises(id, [squat, 999])).rejects.toThrow(
      'Exercise 999 does not exist',
    )
    expect((await getRoutine(id))?.exerciseIds).toEqual([squat])
  })

  it('deletes a routine', async () => {
    const id = await addRoutine('Push')

    await deleteRoutine(id)

    expect(await getRoutine(id)).toBeUndefined()
  })
})
