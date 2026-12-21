import { describe, expect, it } from 'vitest'
import { formatBackupDate } from './formatBackupDate'

describe('formatBackupDate', () => {
  it('shows weekday, day, month, year and time', () => {
    const date = new Date(2026, 11, 21, 14, 5).toISOString()

    expect(formatBackupDate(date)).toBe('Mon, 21 Dec 2026, 14:05')
  })

  it('tells backups from different years apart', () => {
    const date = new Date(2025, 0, 1, 11, 0).toISOString()

    expect(formatBackupDate(date)).toBe('Wed, 1 Jan 2025, 11:00')
  })
})
