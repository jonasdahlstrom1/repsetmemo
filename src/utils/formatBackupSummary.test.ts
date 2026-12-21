import { describe, expect, it } from 'vitest'
import { formatBackupSummary } from './formatBackupSummary'

describe('formatBackupSummary', () => {
  it('counts every table with singular and plural nouns', () => {
    expect(
      formatBackupSummary({
        app: 'repsetmemo',
        version: 1,
        exportedAt: '2026-12-21T12:00:00.000Z',
        exercises: [
          { id: 1, name: 'Squat' },
          { id: 2, name: 'Row' },
        ],
        routines: [{ id: 1, name: 'Legs', exerciseIds: [1] }],
        workouts: [],
        sets: [],
      }),
    ).toBe('2 exercises, 1 routine, 0 workouts and 0 sets')
  })
})
