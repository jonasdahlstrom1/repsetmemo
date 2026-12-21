import { describe, expect, it } from 'vitest'
import { backupFileName } from './backupFileName'

describe('backupFileName', () => {
  it('uses the local date with zero padding', () => {
    expect(backupFileName(new Date(2026, 0, 5, 23, 59))).toBe(
      'repsetmemo-backup-2026-01-05.json',
    )
  })
})
