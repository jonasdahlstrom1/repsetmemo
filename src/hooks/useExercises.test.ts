import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { resetDatabase } from '../test/resetDatabase'
import { useExercises } from './useExercises'

describe('useExercises', () => {
  beforeEach(resetDatabase)

  it('starts undefined, loads the exercises and follows changes', async () => {
    await addExercise('Squat')
    const { result } = renderHook(() => useExercises())

    expect(result.current).toBeUndefined()
    await waitFor(() =>
      expect(result.current?.map((exercise) => exercise.name)).toEqual([
        'Squat',
      ]),
    )

    await addExercise('Bench press')

    await waitFor(() =>
      expect(result.current?.map((exercise) => exercise.name)).toEqual([
        'Bench press',
        'Squat',
      ]),
    )
  })
})
