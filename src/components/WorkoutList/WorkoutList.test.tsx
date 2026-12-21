import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { WorkoutList } from './WorkoutList'

describe('WorkoutList', () => {
  it('links each workout with its title, date and summary', () => {
    const date = new Date(2026, 11, 21, 14, 5).toISOString()
    render(
      <MemoryRouter>
        <WorkoutList
          label="Workouts"
          workouts={[
            { id: 7, date, routineId: 1 },
            { id: 8, date },
          ]}
          routines={[{ id: 1, name: 'Push', exerciseIds: [] }]}
          counts={new Map([[7, { exerciseCount: 2, setCount: 6 }]])}
        />
      </MemoryRouter>,
    )

    const links = within(
      screen.getByRole('list', { name: 'Workouts' }),
    ).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/workouts/7',
      '/workouts/8',
    ])
    expect(links[0]).toHaveTextContent(
      'Push Mon 21 Dec, 14:05 2 exercises · 6 sets',
    )
    expect(links[1]).toHaveTextContent('Empty workout')
    expect(links[1]).toHaveTextContent('No sets logged')
  })
})
