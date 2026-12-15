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
    ['/', 'RepSetMemo', 'RepSetMemo'],
    ['/routines', 'Routines', 'Routines – RepSetMemo'],
    ['/routines/1', 'Edit routine', 'Edit routine – RepSetMemo'],
    ['/exercises', 'Exercises', 'Exercises – RepSetMemo'],
    ['/workouts/1', 'Workout', 'Workout – RepSetMemo'],
    ['/history', 'History', 'History – RepSetMemo'],
    ['/settings', 'Settings', 'Settings – RepSetMemo'],
    ['/no-such-page', 'Page not found', 'Page not found – RepSetMemo'],
  ])('renders %s with its heading and tab title', (path, heading, title) => {
    renderAt(path)

    expect(
      screen.getByRole('heading', { level: 1, name: heading }),
    ).toBeInTheDocument()
    expect(document.title).toBe(title)
  })

  it('leaves focus alone on the first page load', () => {
    renderAt('/history')

    expect(document.body).toHaveFocus()
  })

  it('moves focus to the new page heading after navigating', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('link', { name: 'Settings' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Settings' }),
    ).toHaveFocus()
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

  it('reaches the exercises page from Routines', async () => {
    const user = userEvent.setup()
    renderAt('/routines')

    await user.click(screen.getByRole('link', { name: 'Manage exercises' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Exercises' }),
    ).toHaveFocus()
  })
})
