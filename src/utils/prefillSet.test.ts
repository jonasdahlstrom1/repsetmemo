import { describe, expect, it } from 'vitest'
import type { WorkoutSet } from '../types/models'
import { prefillSet } from './prefillSet'

/**
 * Makes a set with the given values.
 *
 * @param reps - Reps.
 * @param weightKg - Weight in kg.
 * @returns The set.
 */
function set(reps: number, weightKg: number): WorkoutSet {
  return { id: 1, workoutId: 1, exerciseId: 1, reps, weightKg, order: 0 }
}

describe('prefillSet', () => {
  const previous = [set(10, 60), set(8, 70)]

  it('uses the matching set from the previous workout', () => {
    expect(prefillSet(previous, [])).toEqual({ reps: 10, weightKg: 60 })
    expect(prefillSet(previous, [set(10, 62.5)])).toEqual({
      reps: 8,
      weightKg: 70,
    })
  })

  it('repeats the last logged set after the previous ones run out', () => {
    expect(prefillSet(previous, [set(10, 60), set(8, 72.5)])).toEqual({
      reps: 8,
      weightKg: 72.5,
    })
  })

  it('falls back to the last previous set when nothing is logged yet', () => {
    expect(prefillSet([], [set(5, 100)])).toEqual({ reps: 5, weightKg: 100 })
  })

  it('returns undefined without any sets', () => {
    expect(prefillSet([], [])).toBeUndefined()
  })
})
