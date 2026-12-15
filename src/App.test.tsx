import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App'
import { routes } from './routes'

/**
 * Renders the app routes at a given URL.
 *
 * @param path - The URL to start at.
 */
function renderAt(path: string): void {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

describe('App', () => {
  it('renders the start page with the app name', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'RepSetMemo' }),
    ).toBeInTheDocument()
  })

  it.each([
    ['/routines', 'Routines'],
    ['/routines/1', 'Edit routine'],
    ['/exercises', 'Exercises'],
    ['/workouts/1', 'Workout'],
    ['/history', 'History'],
    ['/settings', 'Settings'],
    ['/no-such-page', 'Page not found'],
  ])('renders %s', (path, heading) => {
    renderAt(path)

    expect(
      screen.getByRole('heading', { level: 1, name: heading }),
    ).toBeInTheDocument()
  })

  it('shows the bottom navigation on every page', () => {
    renderAt('/no-such-page')

    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  it('navigates with the bottom navigation and marks the current page', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('link', { name: 'History' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'History' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
      'aria-current',
    )
  })
})
