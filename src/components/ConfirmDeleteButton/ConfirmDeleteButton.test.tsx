import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ConfirmDeleteButton } from './ConfirmDeleteButton'

const PROPS = {
  label: 'Delete routine',
  question: 'Delete Push? Workouts started from it are kept.',
  confirmLabel: 'Delete Push for good',
}

describe('ConfirmDeleteButton', () => {
  it('asks for confirmation with focus on Cancel, then deletes', async () => {
    const onDelete = vi.fn(() => Promise.resolve())
    render(<ConfirmDeleteButton {...PROPS} onDelete={onDelete} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Delete routine' }),
    )

    expect(
      screen.getByText('Delete Push? Workouts started from it are kept.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect(onDelete).not.toHaveBeenCalled()

    await userEvent.click(
      screen.getByRole('button', { name: 'Delete Push for good' }),
    )

    expect(onDelete).toHaveBeenCalledOnce()
  })

  it('returns focus to the button when cancelled', async () => {
    render(<ConfirmDeleteButton {...PROPS} onDelete={vi.fn()} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Delete routine' }),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByRole('button', { name: 'Delete routine' })).toHaveFocus()
  })

  it('shows an error when deleting fails', async () => {
    const onDelete = vi.fn(() => Promise.reject(new Error('Disk full')))
    render(<ConfirmDeleteButton {...PROPS} onDelete={onDelete} />)

    await userEvent.click(
      screen.getByRole('button', { name: 'Delete routine' }),
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Delete Push for good' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent('Disk full')
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Delete routine' }),
      ).toHaveFocus(),
    )
  })
})
