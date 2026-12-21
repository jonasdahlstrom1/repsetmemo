import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Exercise } from '../../types/models'
import { AddRoutineExerciseForm } from './AddRoutineExerciseForm'

const SQUAT: Exercise = { id: 1, name: 'Squat' }
const BENCH: Exercise = { id: 2, name: 'Bench press' }

describe('AddRoutineExerciseForm', () => {
  it('adds the preselected first exercise with one tap', async () => {
    const onAdd = vi.fn(() => Promise.resolve())
    render(<AddRoutineExerciseForm exercises={[BENCH, SQUAT]} onAdd={onAdd} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledWith(BENCH.id)
  })

  it('adds the chosen exercise', async () => {
    const onAdd = vi.fn(() => Promise.resolve())
    render(<AddRoutineExerciseForm exercises={[BENCH, SQUAT]} onAdd={onAdd} />)

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Exercise to add' }),
      'Squat',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledWith(SQUAT.id)
  })

  it('falls back to the first exercise when the chosen one is gone', async () => {
    const { rerender } = render(
      <AddRoutineExerciseForm exercises={[BENCH, SQUAT]} onAdd={vi.fn()} />,
    )
    const select = screen.getByRole('combobox', { name: 'Exercise to add' })
    await userEvent.selectOptions(select, 'Squat')

    rerender(<AddRoutineExerciseForm exercises={[BENCH]} onAdd={vi.fn()} />)

    expect(select).toHaveValue(String(BENCH.id))
  })

  it('shows an error when adding fails', async () => {
    const onAdd = vi.fn(() =>
      Promise.reject(new Error('Exercise 1 does not exist')),
    )
    render(<AddRoutineExerciseForm exercises={[SQUAT]} onAdd={onAdd} />)

    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(() =>
      expect(
        screen.getByRole('combobox', { name: 'Exercise to add' }),
      ).toHaveAccessibleDescription('Exercise 1 does not exist'),
    )
  })
})
