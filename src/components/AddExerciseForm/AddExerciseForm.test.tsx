import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addExercise, getExercises } from '../../db/exercises'
import { resetDatabase } from '../../test/resetDatabase'
import { AddExerciseForm } from './AddExerciseForm'

describe('AddExerciseForm', () => {
  beforeEach(resetDatabase)

  it('adds an exercise, clears the field and keeps focus there', async () => {
    const user = userEvent.setup()
    const onAdded = vi.fn()
    render(<AddExerciseForm onAdded={onAdded} />)
    const field = screen.getByRole('textbox', { name: 'Exercise name' })

    await user.type(field, ' Squat ')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() => expect(field).toHaveValue(''))
    expect(field).toHaveFocus()
    expect(onAdded).toHaveBeenCalledWith('Added Squat')
    expect((await getExercises()).map((exercise) => exercise.name)).toEqual([
      'Squat',
    ])
  })

  it('adds with the Enter key', async () => {
    const user = userEvent.setup()
    render(<AddExerciseForm />)

    await user.type(
      screen.getByRole('textbox', { name: 'Exercise name' }),
      'Deadlift{Enter}',
    )

    expect(await getExercises()).toHaveLength(1)
  })

  it('shows an error for an empty name', async () => {
    const user = userEvent.setup()
    render(<AddExerciseForm />)

    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(
      screen.getByRole('textbox', { name: 'Exercise name' }),
    ).toHaveAccessibleDescription('Name must not be empty')
  })

  it('keeps the text and shows an error for a duplicate name', async () => {
    const user = userEvent.setup()
    await addExercise('Bench press')
    render(<AddExerciseForm />)
    const field = screen.getByRole('textbox', { name: 'Exercise name' })

    await user.type(field, 'bench press{Enter}')

    expect(field).toHaveValue('bench press')
    expect(field).toHaveAccessibleDescription(
      'An exercise named "Bench press" already exists',
    )
    expect(await getExercises()).toHaveLength(1)
  })

  it('clears the error after a successful add', async () => {
    const user = userEvent.setup()
    render(<AddExerciseForm />)
    const field = screen.getByRole('textbox', { name: 'Exercise name' })
    await user.click(screen.getByRole('button', { name: 'Add' }))

    await user.type(field, 'Squat{Enter}')

    await waitFor(() => expect(field).not.toHaveAttribute('aria-invalid'))
  })
})
