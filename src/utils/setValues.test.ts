import { describe, expect, it } from 'vitest'
import { isValidReps, isValidWeightKg } from './setValues'

describe('isValidReps', () => {
  it.each([1, 8, 100])('accepts %d', (reps) => {
    expect(isValidReps(reps)).toBe(true)
  })

  it.each([0, -1, 2.5, NaN, '8', null])('rejects %j', (reps) => {
    expect(isValidReps(reps)).toBe(false)
  })
})

describe('isValidWeightKg', () => {
  it.each([0, 2.5, 100, 142.5])('accepts %d', (weightKg) => {
    expect(isValidWeightKg(weightKg)).toBe(true)
  })

  it.each([-2.5, NaN, Infinity, '60', null])('rejects %j', (weightKg) => {
    expect(isValidWeightKg(weightKg)).toBe(false)
  })
})
