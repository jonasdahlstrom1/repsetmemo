import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { addRoutine } from '../db/routines'
import { getWorkouts, startWorkout } from '../db/workouts'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/**
 * Renders the app at the home page.
 *
 * @returns The router, to check where it navigated.
 */
function renderHome() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  render(<RouterProvider router={router} />)
  return router
}

describe('HomePage', () => {
  beforeEach(resetDatabase)

  it('links to the routines page when there are none', async () => {
    renderHome()

    expect(
      await screen.findByRole('link', { name: 'Create a routine' }),
    ).toHaveAttribute('href', '/routines')
    expect(
      screen.getByRole('button', { name: 'Start empty workout' }),
    ).toBeInTheDocument()
  })

  it('starts a workout from a routine and opens it', async () => {
    const user = userEvent.setup()
    const routineId = await addRoutine('Push')
    const router = renderHome()

    await user.click(await screen.findByRole('button', { name: 'Start Push' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Workout' }),
    ).toBeInTheDocument()
    const [workout] = await getWorkouts()
    expect(workout.routineId).toBe(routineId)
    expect(router.state.location.pathname).toBe(`/workouts/${workout.id}`)
  })

  it('starts one empty workout even on a double tap', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.dblClick(
      screen.getByRole('button', { name: 'Start empty workout' }),
    )

    await screen.findByRole('heading', { level: 1, name: 'Workout' })
    const workouts = await getWorkouts()
    expect(workouts).toHaveLength(1)
    expect(workouts[0].routineId).toBeUndefined()
  })
})

describe('HomePage recent workouts', () => {
  beforeEach(resetDatabase)

  it('shows the three latest workouts and links to History', async () => {
    for (const day of [1, 2, 3, 4]) {
      await startWorkout(undefined, new Date(2026, 11, day))
    }
    renderHome()

    const list = await screen.findByRole('list', { name: 'Recent workouts' })
    expect(within(list).getAllByRole('link')).toHaveLength(3)
    expect(
      screen.getByRole('link', { name: 'See all workouts' }),
    ).toHaveAttribute('href', '/history')
  })
})
