import { describe, expect, it } from 'vitest'
import { formatWorkoutDate } from './formatWorkoutDate'

describe('formatWorkoutDate', () => {
  it('shows weekday, day, month and time', () => {
    const date = new Date(2026, 11, 21, 14, 5).toISOString()

    expect(formatWorkoutDate(date)).toBe('Mon 21 Dec, 14:05')
  })
})
