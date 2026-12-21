import { describe, expect, it } from 'vitest'
import { formatSetCount, workoutTitle } from './workoutSummary'

describe('workoutTitle', () => {
  const routine = { id: 1, name: 'Push', exerciseIds: [] }

  it('uses the routine name', () => {
    expect(workoutTitle({ id: 1, date: '', routineId: 1 }, routine)).toBe(
      'Push',
    )
  })

  it('names an empty and a deleted-routine workout', () => {
    expect(workoutTitle({ id: 1, date: '' }, null)).toBe('Empty workout')
    expect(workoutTitle({ id: 1, date: '', routineId: 9 }, null)).toBe(
      'Deleted routine',
    )
  })
})

describe('formatSetCount', () => {
  it.each([
    [undefined, 'No sets logged'],
    [{ exerciseCount: 1, setCount: 1 }, '1 exercise · 1 set'],
    [{ exerciseCount: 3, setCount: 9 }, '3 exercises · 9 sets'],
  ])('formats %j as %s', (count, expected) => {
    expect(formatSetCount(count)).toBe(expected)
  })
})
