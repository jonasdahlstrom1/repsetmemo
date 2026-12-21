import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { startWorkout } from '../../db/workouts'
import { resetDatabase } from '../../test/resetDatabase'
import { downloadJson } from '../../utils/downloadJson'
import { ExportBackup } from './ExportBackup'

vi.mock('../../utils/downloadJson', () => ({ downloadJson: vi.fn() }))

describe('ExportBackup', () => {
  beforeEach(async () => {
    await resetDatabase()
    vi.mocked(downloadJson).mockReset()
  })

  it('downloads all data as a dated backup file', async () => {
    await startWorkout()
    render(<ExportBackup />)

    await userEvent.click(screen.getByRole('button', { name: 'Export data' }))

    // The status region is there from the start, so wait for its text
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        /^Download started: repsetmemo-backup-\d{4}-\d{2}-\d{2}\.json with 1 workout$/,
      ),
    )
    const [data, fileName] = vi.mocked(downloadJson).mock.calls[0]
    expect(data).toMatchObject({ app: 'repsetmemo', workouts: [{}] })
    expect(fileName).toMatch(/^repsetmemo-backup-/)
  })

  it('shows an error when the download fails', async () => {
    vi.mocked(downloadJson).mockImplementation(() => {
      throw new Error('Downloads are blocked')
    })
    render(<ExportBackup />)

    await userEvent.click(screen.getByRole('button', { name: 'Export data' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Downloads are blocked',
    )
  })
})
