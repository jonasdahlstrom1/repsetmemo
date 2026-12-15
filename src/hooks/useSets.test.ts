import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { addSet, deleteSet } from '../db/sets'
import { startWorkout } from '../db/workouts'
import { resetDatabase } from '../test/resetDatabase'
import { usePreviousSets, useWorkoutSets } from './useSets'

describe('useWorkoutSets', () => {
  beforeEach(resetDatabase)

  it('follows sets as they are logged and deleted', async () => {
    const squat = await addExercise('Squat')
    const workoutId = await startWorkout()
    const { result } = renderHook(() => useWorkoutSets(workoutId))
    await waitFor(() => expect(result.current).toEqual([]))

    const setId = await addSet(workoutId, squat, 5, 100)
    await waitFor(() => expect(result.current).toHaveLength(1))

    await deleteSet(setId)
    await waitFor(() => expect(result.current).toEqual([]))
  })

  it('returns an empty list for an invalid id such as NaN', async () => {
    const { result } = renderHook(() => useWorkoutSets(Number('abc')))

    await waitFor(() => expect(result.current).toEqual([]))
  })
})

describe('usePreviousSets', () => {
  beforeEach(resetDatabase)

  it('returns the previous workout sets, not the current ones', async () => {
    const squat = await addExercise('Squat')
    const previous = await startWorkout(undefined, new Date('2026-12-01'))
    const current = await startWorkout(undefined, new Date('2026-12-08'))
    await addSet(previous, squat, 5, 100)
    await addSet(current, squat, 5, 105)

    const { result } = renderHook(() => usePreviousSets(squat, current))

    await waitFor(() =>
      expect(result.current?.map((set) => set.weightKg)).toEqual([100]),
    )
  })

  it('returns an empty list for a new exercise', async () => {
    const squat = await addExercise('Squat')
    const current = await startWorkout()

    const { result } = renderHook(() => usePreviousSets(squat, current))

    await waitFor(() => expect(result.current).toEqual([]))
  })

  it('returns an empty list for an invalid exercise id', async () => {
    const { result } = renderHook(() => usePreviousSets(NaN, 1))

    await waitFor(() => expect(result.current).toEqual([]))
  })
})
