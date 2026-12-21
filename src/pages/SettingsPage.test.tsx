import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/**
 * Renders the settings page with the browser's storage state.
 *
 * @param persisted - What `navigator.storage.persisted()` resolves to.
 */
function renderSettings(persisted: boolean) {
  vi.stubGlobal('navigator', {
    ...navigator,
    storage: { persisted: vi.fn().mockResolvedValue(persisted) },
  })
  const router = createMemoryRouter(routes, { initialEntries: ['/settings'] })
  render(<RouterProvider router={router} />)
}

describe('SettingsPage', () => {
  beforeEach(resetDatabase)
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('asks to export regularly when storage is not persistent', async () => {
    renderSettings(false)

    expect(
      await screen.findByText(/export a backup regularly/),
    ).toBeInTheDocument()
  })

  it('says when storage is persistent', async () => {
    renderSettings(true)

    expect(
      await screen.findByText(/keeps it even when space runs low/),
    ).toBeInTheDocument()
  })

  it('offers export and import', () => {
    renderSettings(true)

    expect(
      screen.getByRole('button', { name: 'Export data' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Choose backup file')).toHaveAttribute(
      'type',
      'file',
    )
  })
})
