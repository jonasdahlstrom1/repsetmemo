import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { addRoutine } from '../db/routines'
import { addSet } from '../db/sets'
import { startWorkout } from '../db/workouts'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/** Renders the app at the history page. */
function renderHistory() {
  const router = createMemoryRouter(routes, { initialEntries: ['/history'] })
  render(<RouterProvider router={router} />)
}

describe('HistoryPage', () => {
  beforeEach(resetDatabase)

  it('links to the home page when there are no workouts', async () => {
    renderHistory()

    expect(
      await screen.findByRole('link', { name: 'Start one' }),
    ).toHaveAttribute('href', '/')
  })

  it('lists workouts newest first with what was logged', async () => {
    const squat = await addExercise('Squat')
    const routineId = await addRoutine('Legs', [squat])
    const older = await startWorkout(routineId, new Date(2026, 11, 1))
    await addSet(older, squat, 5, 100)
    await addSet(older, squat, 5, 100)
    const newer = await startWorkout(undefined, new Date(2026, 11, 8))
    renderHistory()

    const list = await screen.findByRole('list', { name: 'Workouts' })
    const links = within(list).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      `/workouts/${newer}`,
      `/workouts/${older}`,
    ])
    expect(links[0]).toHaveTextContent('Empty workout')
    expect(links[1]).toHaveTextContent('Legs')
    expect(links[1]).toHaveTextContent('1 exercise · 2 sets')
  })
})
