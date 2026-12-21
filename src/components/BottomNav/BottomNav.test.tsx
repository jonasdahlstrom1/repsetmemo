import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { BottomNav } from './BottomNav'

/**
 * Renders the navigation at a given URL.
 *
 * @param path - The current URL.
 */
function renderAt(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <BottomNav />
    </MemoryRouter>,
  )
}

describe('BottomNav', () => {
  it('links to the main sections in order', () => {
    renderAt('/')

    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'Home',
      'Routines',
      'History',
      'Settings',
    ])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/routines',
      '/history',
      '/settings',
    ])
  })

  it('marks only Home as current on the start page', () => {
    renderAt('/')

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Routines' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('marks Routines as current on the exercises page', () => {
    renderAt('/exercises')

    expect(screen.getByRole('link', { name: 'Routines' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getAllByRole('link', { current: 'page' })).toHaveLength(1)
  })

  it('marks History as current on a workout page', () => {
    renderAt('/workouts/7')

    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getAllByRole('link', { current: 'page' })).toHaveLength(1)
  })

  it('does not match paths that only share a prefix', () => {
    renderAt('/routinesxyz')

    expect(screen.getByRole('link', { name: 'Routines' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('marks a section as current on its sub-pages', () => {
    renderAt('/routines/3')

    expect(screen.getByRole('link', { name: 'Routines' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute(
      'aria-current',
    )
  })
})
