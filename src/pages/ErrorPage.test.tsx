import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getExercises } from '../db/exercises'
import { routes } from '../routes'
import { ErrorPage } from './ErrorPage'

// The real data layer, wrapped so reading the exercises can fail
vi.mock('../db/exercises', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../db/exercises')>()
  return { ...actual, getExercises: vi.fn(actual.getExercises) }
})

describe('ErrorPage', () => {
  beforeEach(() => {
    // React and React Router log the error that the page replaces
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('replaces a page whose data cannot be read, and keeps the navigation', async () => {
    vi.mocked(getExercises).mockRejectedValueOnce(new Error('Internal detail'))
    const user = userEvent.setup()
    const router = createMemoryRouter(routes, {
      initialEntries: ['/exercises'],
    })
    render(<RouterProvider router={router} />)

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Something went wrong',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Try again')
    expect(document.title).toBe('Something went wrong – RepSetMemo')
    expect(screen.queryByText(/Internal detail/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Settings' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Settings' }),
    ).toBeInTheDocument()
  })

  it('retries when asked', async () => {
    const onRetry = vi.fn()
    const user = userEvent.setup()
    render(<ErrorPage onRetry={onRetry} />)

    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(onRetry).toHaveBeenCalledOnce()
  })
})
