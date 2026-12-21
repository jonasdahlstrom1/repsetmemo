import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { exportAll } from '../../db/backup'
import { addExercise, getExercises } from '../../db/exercises'
import { resetDatabase } from '../../test/resetDatabase'
import { ImportBackup } from './ImportBackup'

/**
 * Makes a backup file with the given exercises.
 *
 * @param exerciseNames - The exercise names in the backup.
 * @returns The file.
 */
function backupFile(exerciseNames = ['Row']): File {
  const backup = {
    app: 'repsetmemo',
    version: 1,
    exportedAt: new Date(2026, 11, 21, 14, 5).toISOString(),
    exercises: exerciseNames.map((name, index) => ({ id: index + 1, name })),
    routines: [],
    workouts: [],
    sets: [],
  }
  return new File([JSON.stringify(backup)], 'backup.json')
}

/**
 * Makes a file whose contents take a while to read.
 *
 * @param file - The file to wrap.
 * @param name - The file name.
 * @param delay - How long reading takes, in milliseconds.
 * @returns The file.
 */
function slowFile(file: File, name: string, delay: number): File {
  const slow = new File([file], name)
  Object.defineProperty(slow, 'text', {
    value: () =>
      new Promise((resolve) => setTimeout(() => resolve(file.text()), delay)),
  })
  return slow
}

describe('ImportBackup', () => {
  beforeEach(resetDatabase)

  it('shows what the file has and replaces all data after confirming', async () => {
    const user = userEvent.setup()
    await addExercise('Squat')
    render(<ImportBackup />)

    await user.upload(screen.getByLabelText('Choose backup file'), backupFile())

    expect(screen.getByText('backup.json')).toBeInTheDocument()
    expect(
      await screen.findByText(
        /This backup from Mon, 21 Dec 2026, 14:05 has 1 exercise, 0 routines, 0 workouts and 0 sets\./,
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect((await getExercises()).map((e) => e.name)).toEqual(['Squat'])

    await user.click(screen.getByRole('button', { name: 'Replace all data' }))

    await waitFor(async () =>
      expect((await getExercises()).map((e) => e.name)).toEqual(['Row']),
    )
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'Restored 1 exercise, 0 routines, 0 workouts and 0 sets',
      ),
    )
    expect(
      screen.queryByRole('button', { name: 'Replace all data' }),
    ).not.toBeInTheDocument()
  })

  it('changes nothing when cancelled', async () => {
    const user = userEvent.setup()
    await addExercise('Squat')
    render(<ImportBackup />)

    await user.upload(screen.getByLabelText('Choose backup file'), backupFile())
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))

    await waitFor(() =>
      expect(screen.getByLabelText('Choose backup file')).toHaveFocus(),
    )
    expect((await exportAll()).exercises.map((e) => e.name)).toEqual(['Squat'])
  })

  it('ignores a file that finishes reading after a newer choice', async () => {
    render(<ImportBackup />)
    const input = screen.getByLabelText('Choose backup file')

    fireEvent.change(input, {
      target: {
        files: [slowFile(backupFile(['Row', 'Squat']), 'old.json', 100)],
      },
    })
    fireEvent.change(input, {
      target: { files: [slowFile(backupFile(), 'new.json', 10)] },
    })

    expect(
      await screen.findByText(/has 1 exercise, 0 routines/),
    ).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect(screen.getByText('new.json')).toBeInTheDocument()
    expect(screen.getByText(/has 1 exercise, 0 routines/)).toBeInTheDocument()
    expect(screen.queryByText(/has 2 exercises/)).not.toBeInTheDocument()
  })

  it('shows why an invalid file cannot be imported', async () => {
    const user = userEvent.setup()
    render(<ImportBackup />)

    await user.upload(
      screen.getByLabelText('Choose backup file'),
      new File(['{"app":"other"}'], 'other.json'),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Not a RepSetMemo backup',
    )
    expect(
      screen.getByLabelText('Choose backup file'),
    ).toHaveAccessibleDescription('Not a RepSetMemo backup')
    expect(
      screen.queryByRole('button', { name: 'Replace all data' }),
    ).not.toBeInTheDocument()
  })
})
