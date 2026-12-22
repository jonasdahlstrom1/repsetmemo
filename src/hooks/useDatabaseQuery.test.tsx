import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '../db/database'
import { addExercise } from '../db/exercises'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/**
 * Renders the app routes at a given URL.
 *
 * @param path - The URL to start at.
 */
function renderAt(path: string): void {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('useDatabaseQuery', () => {
  beforeEach(async () => {
    await resetDatabase()
    // React and React Router log the error that the page replaces
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    // Clears the failure, so the next test can open the database again
    db.close({ disableAutoOpen: false })
    await db.open()
  })

  it.each([
    '/',
    '/routines',
    '/routines/1',
    '/exercises',
    '/workouts/1',
    '/history',
  ])(
    'shows the error page on %s when the database cannot open',
    async (path) => {
      db.close({ disableAutoOpen: false })
      vi.spyOn(indexedDB, 'open').mockImplementation(() => {
        throw new DOMException('Denied', 'SecurityError')
      })

      renderAt(path)

      expect(
        await screen.findByRole('heading', { name: 'Something went wrong' }),
      ).toBeInTheDocument()
    },
  )

  it('opens the database again after a temporary close', async () => {
    await addExercise('Squat')
    db.close({ disableAutoOpen: false })

    renderAt('/exercises')

    expect(await screen.findByText('Squat')).toBeInTheDocument()
  })
})
