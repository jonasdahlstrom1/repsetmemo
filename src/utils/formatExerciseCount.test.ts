import { describe, expect, it } from 'vitest'
import { formatExerciseCount } from './formatExerciseCount'

describe('formatExerciseCount', () => {
  it.each([
    [0, 'No exercises'],
    [1, '1 exercise'],
    [2, '2 exercises'],
    [12, '12 exercises'],
  ])('describes %d', (count, text) => {
    expect(formatExerciseCount(count)).toBe(text)
  })
})
