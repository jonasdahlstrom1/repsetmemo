import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { addRoutine } from '../db/routines'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/**
 * Renders the app on the routines page.
 *
 * @returns The router, to check where it navigated.
 */
function renderPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/routines'] })
  render(<RouterProvider router={router} />)
  return router
}

describe('RoutinesPage', () => {
  beforeEach(resetDatabase)

  it('shows loading first and then an empty state', async () => {
    renderPage()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Routines' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    expect(
      await screen.findByText('No routines yet. Create your first one below.'),
    ).toBeInTheDocument()
  })

  it('lists routines by name with their exercise count, linking to each', async () => {
    const squat = await addExercise('Squat')
    const bench = await addExercise('Bench press')
    const legs = await addRoutine('Legs', [squat])
    const full = await addRoutine('Full body', [squat, bench])
    await addRoutine('Arms')

    renderPage()

    const list = await screen.findByRole('list', { name: 'Routines' })
    const links = within(list).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'ArmsNo exercises',
      'Full body2 exercises',
      'Legs1 exercise',
    ])
    expect(links[1]).toHaveAttribute('href', `/routines/${full}`)
    expect(links[2]).toHaveAttribute('href', `/routines/${legs}`)
  })

  it('creates a routine and opens it for editing', async () => {
    const user = userEvent.setup()
    const router = renderPage()
    await screen.findByText(/No routines yet/)

    await user.type(
      screen.getByRole('textbox', { name: 'Routine name' }),
      'Push{Enter}',
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Edit routine' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/routines\/\d+$/)
  })

  it('links to the exercises page', async () => {
    renderPage()

    expect(
      screen.getByRole('link', { name: 'Manage exercises' }),
    ).toHaveAttribute('href', '/exercises')
  })
})
