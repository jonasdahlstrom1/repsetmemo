import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addRoutine, getRoutine } from '../../db/routines'
import { resetDatabase } from '../../test/resetDatabase'
import type { Routine } from '../../types/models'
import { RenameRoutineForm } from './RenameRoutineForm'

/**
 * Creates a routine and renders the form for it.
 *
 * @returns The routine and the rename callback spy.
 */
async function renderForm() {
  const id = await addRoutine('Push')
  const routine = (await getRoutine(id)) as Routine
  const onRenamed = vi.fn()
  render(<RenameRoutineForm routine={routine} onRenamed={onRenamed} />)
  return { routine, onRenamed }
}

describe('RenameRoutineForm', () => {
  beforeEach(resetDatabase)

  it('starts with the current name and saves a new one', async () => {
    const { routine, onRenamed } = await renderForm()
    const field = screen.getByRole('textbox', { name: 'Routine name' })
    expect(field).toHaveValue('Push')

    await userEvent.clear(field)
    await userEvent.type(field, ' Push day {Enter}')

    await waitFor(() =>
      expect(onRenamed).toHaveBeenCalledWith('Renamed to Push day'),
    )
    expect((await getRoutine(routine.id))?.name).toBe('Push day')
    expect(field).toHaveValue('Push day')
  })

  it('does nothing when the name is unchanged', async () => {
    const { onRenamed } = await renderForm()

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onRenamed).not.toHaveBeenCalled()
  })

  it('shows an error for an empty name', async () => {
    const { routine } = await renderForm()
    const field = screen.getByRole('textbox', { name: 'Routine name' })

    await userEvent.clear(field)
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(field).toHaveAccessibleDescription('Name must not be empty'),
    )
    expect((await getRoutine(routine.id))?.name).toBe('Push')
  })
})
