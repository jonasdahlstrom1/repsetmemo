import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { addRoutine, getRoutine } from '../db/routines'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/**
 * Renders the app at a URL.
 *
 * @param path - The URL, e.g. "/routines/1".
 * @returns The router, to check where it navigated.
 */
function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

/**
 * Reads the exercise names in the routine list, in display order.
 *
 * @returns The names.
 */
async function listedNames(): Promise<string[]> {
  const list = await screen.findByRole('list', { name: 'Exercises' })
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent?.replace(/^\d+|↑↓✕$/g, '') ?? '')
}

/**
 * Creates three exercises and a routine with the first two.
 *
 * @returns The ids.
 */
async function seed() {
  const squat = await addExercise('Squat')
  const bench = await addExercise('Bench press')
  const row = await addExercise('Row')
  const routineId = await addRoutine('Full body', [squat, bench])
  return { squat, bench, row, routineId }
}

describe('RoutineEditPage', () => {
  beforeEach(resetDatabase)

  it.each(['/routines/999', '/routines/abc'])(
    'shows not found for %s',
    async (path) => {
      renderAt(path)

      expect(
        screen.getByRole('heading', { level: 1, name: 'Edit routine' }),
      ).toBeInTheDocument()
      expect(await screen.findByText('Routine not found.')).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: '‹ All routines' }),
      ).toHaveAttribute('href', '/routines')
    },
  )

  it('shows the name and the exercises in routine order', async () => {
    const { routineId } = await seed()
    renderAt(`/routines/${routineId}`)

    expect(
      await screen.findByRole('textbox', { name: 'Routine name' }),
    ).toHaveValue('Full body')
    expect(await listedNames()).toEqual(['Squat', 'Bench press'])
  })

  it('moves an exercise down and keeps focus on it', async () => {
    const user = userEvent.setup()
    const { routineId, squat, bench } = await seed()
    renderAt(`/routines/${routineId}`)

    await user.click(
      await screen.findByRole('button', { name: 'Move Squat down' }),
    )

    await waitFor(async () =>
      expect(await listedNames()).toEqual(['Bench press', 'Squat']),
    )
    expect((await getRoutine(routineId))?.exerciseIds).toEqual([bench, squat])
    // Squat is now last, so focus falls back to its Move up button
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Move Squat up' }),
      ).toHaveFocus(),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Moved Squat to position 2 of 2',
    )
  })

  it('adds an exercise at the end with one tap', async () => {
    const user = userEvent.setup()
    const { routineId } = await seed()
    renderAt(`/routines/${routineId}`)

    const select = await screen.findByRole('combobox', {
      name: 'Exercise to add',
    })
    expect(within(select).getAllByRole('option')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Add' }))

    await waitFor(async () =>
      expect(await listedNames()).toEqual(['Squat', 'Bench press', 'Row']),
    )
    expect(
      screen.getByText('All your exercises are in this routine.'),
    ).toBeInTheDocument()
  })

  it('keeps every change when buttons are tapped in quick succession', async () => {
    const { squat, bench, row, routineId } = await seed()
    renderAt(`/routines/${routineId}`)
    const moveDown = await screen.findByRole('button', {
      name: 'Move Squat down',
    })
    const add = screen.getByRole('button', { name: 'Add' })

    // Both taps land before the first change is saved
    fireEvent.click(moveDown)
    fireEvent.click(add)

    await waitFor(async () =>
      expect((await getRoutine(routineId))?.exerciseIds).toEqual([
        bench,
        squat,
        row,
      ]),
    )
    await waitFor(async () =>
      expect(await listedNames()).toEqual(['Bench press', 'Squat', 'Row']),
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('removes an exercise and moves focus to the list heading', async () => {
    const user = userEvent.setup()
    const { routineId } = await seed()
    renderAt(`/routines/${routineId}`)

    await user.click(
      await screen.findByRole('button', { name: 'Remove Squat from routine' }),
    )

    await waitFor(async () =>
      expect(await listedNames()).toEqual(['Bench press']),
    )
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 2, name: 'Exercises' }),
      ).toHaveFocus(),
    )
    expect(screen.getByRole('status')).toHaveTextContent('Removed Squat')
  })

  it('renames the routine', async () => {
    const user = userEvent.setup()
    const { routineId } = await seed()
    renderAt(`/routines/${routineId}`)

    const field = await screen.findByRole('textbox', { name: 'Routine name' })
    await user.clear(field)
    await user.type(field, 'Upper body{Enter}')

    await waitFor(async () =>
      expect((await getRoutine(routineId))?.name).toBe('Upper body'),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Renamed to Upper body',
    )
  })

  it('deletes the routine after confirming and returns to the list', async () => {
    const user = userEvent.setup()
    const { routineId } = await seed()
    const router = renderAt(`/routines/${routineId}`)

    await user.click(
      await screen.findByRole('button', { name: 'Delete routine' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Delete Full body for good' }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Routines' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/routines')
    expect(await getRoutine(routineId)).toBeUndefined()
  })

  it('links to the exercises page when there are no exercises', async () => {
    const routineId = await addRoutine('Empty')
    renderAt(`/routines/${routineId}`)

    expect(
      await screen.findByText('No exercises yet. Add them below.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Create exercises' }),
    ).toHaveAttribute('href', '/exercises')
  })
})
