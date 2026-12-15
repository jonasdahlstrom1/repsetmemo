import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Layout } from './Layout'

describe('Layout', () => {
  it('renders the matched page inside main, followed by the navigation', () => {
    const router = createMemoryRouter([
      {
        element: <Layout />,
        children: [{ index: true, element: <p>Page content</p> }],
      },
    ])

    render(<RouterProvider router={router} />)

    const main = screen.getByRole('main')
    expect(main).toHaveTextContent('Page content')
    expect(main.nextElementSibling).toBe(
      screen.getByRole('navigation', { name: 'Main' }),
    )
  })
})
