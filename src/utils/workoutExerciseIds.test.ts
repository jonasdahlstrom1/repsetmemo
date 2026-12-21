import { describe, expect, it } from 'vitest'
import type { WorkoutSet } from '../types/models'
import { workoutExerciseIds } from './workoutExerciseIds'

/**
 * Makes a logged set.
 *
 * @param id - The set id, which follows the logging order.
 * @param exerciseId - The exercise.
 * @returns The set.
 */
function set(id: number, exerciseId: number): WorkoutSet {
  return { id, workoutId: 1, exerciseId, reps: 5, weightKg: 50, order: 0 }
}

describe('workoutExerciseIds', () => {
  it('lists the routine first, then logged, then added exercises', () => {
    expect(
      workoutExerciseIds([3, 1], [set(2, 7), set(1, 5), set(3, 1)], [9]),
    ).toEqual([3, 1, 5, 7, 9])
  })

  it('lists each exercise once', () => {
    expect(workoutExerciseIds([1], [set(1, 1), set(2, 2)], [2, 1])).toEqual([
      1, 2,
    ])
  })

  it('returns an empty list for an empty workout', () => {
    expect(workoutExerciseIds([], [], [])).toEqual([])
  })
})
