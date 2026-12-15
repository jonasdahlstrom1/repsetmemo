import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { deleteWorkout, startWorkout } from '../db/workouts'
import { resetDatabase } from '../test/resetDatabase'
import { useWorkout, useWorkouts } from './useWorkouts'

describe('useWorkouts', () => {
  beforeEach(resetDatabase)

  it('loads workouts newest first and follows changes', async () => {
    await startWorkout(undefined, new Date('2026-12-01T18:00:00Z'))
    const { result } = renderHook(() => useWorkouts())
    await waitFor(() => expect(result.current).toHaveLength(1))

    await startWorkout(undefined, new Date('2026-12-08T18:00:00Z'))

    await waitFor(() =>
      expect(result.current?.map((workout) => workout.date)).toEqual([
        '2026-12-08T18:00:00.000Z',
        '2026-12-01T18:00:00.000Z',
      ]),
    )
  })
})

describe('useWorkout', () => {
  beforeEach(resetDatabase)

  it('loads one workout and becomes null when it is deleted', async () => {
    const id = await startWorkout()
    const { result } = renderHook(() => useWorkout(id))
    await waitFor(() => expect(result.current?.id).toBe(id))

    await deleteWorkout(id)

    await waitFor(() => expect(result.current).toBeNull())
  })

  it('returns null for an invalid id such as NaN', async () => {
    const { result } = renderHook(() => useWorkout(Number('abc')))

    await waitFor(() => expect(result.current).toBeNull())
  })
})
