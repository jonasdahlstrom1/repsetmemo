import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '../../db/database'
import { addExercise } from '../../db/exercises'
import { addSet } from '../../db/sets'
import { startWorkout } from '../../db/workouts'
import { resetDatabase } from '../../test/resetDatabase'
import type { Exercise } from '../../types/models'
import { ExerciseItem, type ExerciseItemProps } from './ExerciseItem'

/**
 * Adds an exercise and renders its row in a list.
 *
 * @param name - The exercise name.
 * @param props - Optional callbacks.
 * @returns The stored exercise.
 */
async function renderItem(
  name: string,
  props: Partial<ExerciseItemProps> = {},
): Promise<Exercise> {
  const id = await addExercise(name)
  const exercise = { id, name }
  render(
    <ul>
      <ExerciseItem exercise={exercise} {...props} />
    </ul>,
  )
  return exercise
}

describe('ExerciseItem', () => {
  beforeEach(resetDatabase)

  it('shows the name with Rename and Delete buttons', async () => {
    await renderItem('Squat')

    expect(screen.getByRole('listitem')).toHaveTextContent('Squat')
    expect(
      screen.getByRole('button', { name: 'Rename Squat' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Delete Squat' }),
    ).toBeInTheDocument()
  })

  it('renames with Enter and returns focus to Rename', async () => {
    const user = userEvent.setup()
    const onRenamed = vi.fn()
    const { id } = await renderItem('Squat', { onRenamed })

    await user.click(screen.getByRole('button', { name: 'Rename Squat' }))
    const field = screen.getByRole('textbox', { name: 'New name for Squat' })
    expect(field).toHaveFocus()
    expect(field).toHaveValue('Squat')
    await user.clear(field)
    await user.type(field, 'Back squat{Enter}')

    // The parent would pass the new name; this test keeps the old prop
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Rename Squat' }),
      ).toHaveFocus(),
    )
    expect((await db.exercises.get(id))?.name).toBe('Back squat')
    expect(onRenamed).toHaveBeenCalledWith('Renamed to Back squat')
  })

  it('cancels renaming with Escape without saving', async () => {
    const user = userEvent.setup()
    const { id } = await renderItem('Squat')

    await user.click(screen.getByRole('button', { name: 'Rename Squat' }))
    await user.type(
      screen.getByRole('textbox', { name: 'New name for Squat' }),
      ' 2{Escape}',
    )

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect((await db.exercises.get(id))?.name).toBe('Squat')
    expect(screen.getByRole('button', { name: 'Rename Squat' })).toHaveFocus()
  })

  it('shows a duplicate name error at the field', async () => {
    const user = userEvent.setup()
    await addExercise('Deadlift')
    await renderItem('Squat')

    await user.click(screen.getByRole('button', { name: 'Rename Squat' }))
    const field = screen.getByRole('textbox', { name: 'New name for Squat' })
    await user.clear(field)
    await user.type(field, 'deadlift{Enter}')

    await waitFor(() =>
      expect(field).toHaveAccessibleDescription(
        'An exercise named "Deadlift" already exists',
      ),
    )
    expect(field).toHaveAttribute('aria-invalid', 'true')
  })

  it('ignores Escape while a rename is saving and then shows its error', async () => {
    const user = userEvent.setup()
    await addExercise('Deadlift')
    await renderItem('Squat')
    let finishSave = () => {}
    const blocked = new Promise<void>((resolve) => {
      finishSave = resolve
    })
    // Holds the save open, so Escape arrives while it is running
    const realTransaction = db.transaction.bind(db)
    const spy = vi
      .spyOn(db, 'transaction')
      .mockImplementationOnce(((...args: unknown[]) =>
        blocked.then(() =>
          (realTransaction as (...a: unknown[]) => unknown)(...args),
        )) as typeof db.transaction)

    await user.click(screen.getByRole('button', { name: 'Rename Squat' }))
    const field = screen.getByRole('textbox', { name: 'New name for Squat' })
    await user.clear(field)
    await user.type(field, 'deadlift{Enter}')
    await user.keyboard('{Escape}')
    finishSave()

    await waitFor(() =>
      expect(field).toHaveAccessibleDescription(
        'An exercise named "Deadlift" already exists',
      ),
    )
    expect(field).toBeInTheDocument()
    spy.mockRestore()
  })

  it('asks for confirmation before deleting, with focus on Cancel', async () => {
    const user = userEvent.setup()
    const { id } = await renderItem('Squat')

    await user.click(screen.getByRole('button', { name: 'Delete Squat' }))

    expect(screen.getByRole('listitem')).toHaveTextContent('Delete Squat?')
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(await db.exercises.get(id)).toBeDefined()
    expect(screen.getByRole('button', { name: 'Rename Squat' })).toHaveFocus()
  })

  it('deletes after confirming', async () => {
    const user = userEvent.setup()
    const onDeleted = vi.fn()
    const { id } = await renderItem('Squat', { onDeleted })

    await user.click(screen.getByRole('button', { name: 'Delete Squat' }))
    await user.click(
      screen.getByRole('button', { name: 'Delete Squat for good' }),
    )

    await waitFor(() => expect(onDeleted).toHaveBeenCalledWith('Deleted Squat'))
    expect(await db.exercises.get(id)).toBeUndefined()
  })

  it('explains why an exercise with logged sets cannot be deleted', async () => {
    const user = userEvent.setup()
    const exercise = await renderItem('Squat')
    await addSet(await startWorkout(), exercise.id, 5, 100)

    await user.click(screen.getByRole('button', { name: 'Delete Squat' }))
    await user.click(
      screen.getByRole('button', { name: 'Delete Squat for good' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An exercise with logged sets cannot be deleted',
    )
    expect(await db.exercises.get(exercise.id)).toBeDefined()
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Rename Squat' }),
      ).toHaveFocus(),
    )
  })
})
