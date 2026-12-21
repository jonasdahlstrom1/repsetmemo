import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getRoutine } from '../../db/routines'
import { resetDatabase } from '../../test/resetDatabase'
import { AddRoutineForm } from './AddRoutineForm'

describe('AddRoutineForm', () => {
  beforeEach(resetDatabase)

  it('creates a routine with a trimmed name and reports its id', async () => {
    const onAdded = vi.fn()
    render(<AddRoutineForm onAdded={onAdded} />)

    await userEvent.type(
      screen.getByRole('textbox', { name: 'Routine name' }),
      ' Push day {Enter}',
    )

    await waitFor(() => expect(onAdded).toHaveBeenCalledOnce())
    const routine = await getRoutine(onAdded.mock.calls[0][0])
    expect(routine).toMatchObject({ name: 'Push day', exerciseIds: [] })
  })

  it('shows an error for an empty name and keeps focus in the field', async () => {
    const onAdded = vi.fn()
    render(<AddRoutineForm onAdded={onAdded} />)

    await userEvent.click(screen.getByRole('button', { name: 'Create' }))

    const field = screen.getByRole('textbox', { name: 'Routine name' })
    await waitFor(() =>
      expect(field).toHaveAccessibleDescription('Name must not be empty'),
    )
    expect(field).toHaveFocus()
    expect(onAdded).not.toHaveBeenCalled()
  })
})
