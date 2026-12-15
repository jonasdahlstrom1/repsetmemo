import { beforeEach, describe, expect, it } from 'vitest'
import { resetDatabase } from '../test/resetDatabase'
import {
  addRoutine,
  deleteRoutine,
  getRoutine,
  getRoutines,
  renameRoutine,
  setRoutineExercises,
} from './routines'

describe('routines', () => {
  beforeEach(resetDatabase)

  it('adds routines and lists them by name', async () => {
    await addRoutine('Upper body')
    await addRoutine(' Lower body ', [3, 1])

    const routines = await getRoutines()

    expect(routines.map((routine) => routine.name)).toEqual([
      'Lower body',
      'Upper body',
    ])
    expect(routines[0].exerciseIds).toEqual([3, 1])
    expect(routines[1].exerciseIds).toEqual([])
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
    const id = await addRoutine('Push', [1, 2])

    await setRoutineExercises(id, [2, 1, 3])

    expect((await getRoutine(id))?.exerciseIds).toEqual([2, 1, 3])
  })

  it('rejects updates to a routine that does not exist', async () => {
    await expect(renameRoutine(999, 'Push')).rejects.toThrow(
      'Routine 999 does not exist',
    )
    await expect(setRoutineExercises(999, [])).rejects.toThrow(
      'Routine 999 does not exist',
    )
  })

  it('deletes a routine', async () => {
    const id = await addRoutine('Push')

    await deleteRoutine(id)

    expect(await getRoutine(id)).toBeUndefined()
  })
})
