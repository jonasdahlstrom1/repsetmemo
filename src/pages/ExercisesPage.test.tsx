import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/** Renders the app on the exercises page. */
function renderPage(): void {
  const router = createMemoryRouter(routes, {
    initialEntries: ['/exercises'],
  })
  render(<RouterProvider router={router} />)
}

/**
 * Reads the exercise names in the list, in display order.
 *
 * @returns The names.
 */
async function listedNames(): Promise<string[]> {
  const list = await screen.findByRole('list', { name: 'Exercises' })
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent?.replace(/RenameDelete$/, '') ?? '')
}

describe('ExercisesPage', () => {
  beforeEach(resetDatabase)

  it('shows loading first and then an empty state', async () => {
    renderPage()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Exercises' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    expect(
      await screen.findByText('No exercises yet. Add your first one below.'),
    ).toBeInTheDocument()
  })

  it('lists exercises alphabetically regardless of case', async () => {
    await addExercise('Squat')
    await addExercise('bench press')
    await addExercise('Deadlift')

    renderPage()

    expect(await listedNames()).toEqual(['bench press', 'Deadlift', 'Squat'])
  })

  it('adds an exercise to the list and announces it', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText(/No exercises yet/)

    await user.type(
      screen.getByRole('textbox', { name: 'Exercise name' }),
      'Squat{Enter}',
    )

    await waitFor(async () => expect(await listedNames()).toEqual(['Squat']))
    expect(screen.getByRole('status')).toHaveTextContent('Added Squat')
  })

  it('renames an exercise in place and keeps focus on its row', async () => {
    const user = userEvent.setup()
    await addExercise('Squat')
    renderPage()

    await user.click(
      await screen.findByRole('button', { name: 'Rename Squat' }),
    )
    const field = screen.getByRole('textbox', { name: 'New name for Squat' })
    await user.clear(field)
    await user.type(field, 'Back squat{Enter}')

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Rename Back squat' }),
      ).toHaveFocus(),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Renamed to Back squat',
    )
  })

  it('deletes after confirming and moves focus to the heading', async () => {
    const user = userEvent.setup()
    await addExercise('Squat')
    await addExercise('Deadlift')
    renderPage()

    await user.click(
      await screen.findByRole('button', { name: 'Delete Squat' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Delete Squat for good' }),
    )

    await screen.findByText(/Deleted Squat/)
    await waitFor(async () => expect(await listedNames()).toEqual(['Deadlift']))
    expect(
      screen.getByRole('heading', { level: 1, name: 'Exercises' }),
    ).toHaveFocus()
  })

  it('marks Routines as the current section', async () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Routines' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
