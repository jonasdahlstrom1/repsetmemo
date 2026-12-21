import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { addExercise } from '../db/exercises'
import { addRoutine, removeRoutineExercise } from '../db/routines'
import { addSet, getSetsForWorkout } from '../db/sets'
import { getWorkout, startWorkout } from '../db/workouts'
import { routes } from '../routes'
import { resetDatabase } from '../test/resetDatabase'

/**
 * Renders the app at a URL.
 *
 * @param path - The URL, e.g. "/workouts/1".
 * @returns The router, to check where it navigated.
 */
function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

/**
 * Reads the exercise headings on the page, in order.
 *
 * @returns The exercise names.
 */
async function exerciseNames(): Promise<string[]> {
  const headings = await screen.findAllByRole('heading', { level: 2 })
  return headings.map((heading) => heading.textContent ?? '')
}

describe('WorkoutPage', () => {
  beforeEach(resetDatabase)

  it.each(['/workouts/999', '/workouts/abc'])(
    'shows not found for %s',
    async (path) => {
      renderAt(path)

      expect(
        screen.getByRole('heading', { level: 1, name: 'Workout' }),
      ).toBeInTheDocument()
      expect(await screen.findByText(/Workout not found/)).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'Start a new workout' }),
      ).toHaveAttribute('href', '/')
    },
  )

  it('shows the routine exercises in order, prefilled from last time', async () => {
    const user = userEvent.setup()
    const squat = await addExercise('Squat')
    const bench = await addExercise('Bench press')
    const routineId = await addRoutine('Push', [bench, squat])
    const previousId = await startWorkout(routineId, new Date(2026, 0, 1))
    await addSet(previousId, bench, 8, 80)
    const workoutId = await startWorkout(routineId)
    renderAt(`/workouts/${workoutId}`)

    expect(await screen.findByText('Push')).toBeInTheDocument()
    expect(await exerciseNames()).toEqual(['Bench press', 'Squat'])
    const benchSection = screen.getByRole('region', { name: 'Bench press' })
    await user.click(
      await within(benchSection).findByRole('button', { name: 'Log set 1' }),
    )

    await waitFor(async () =>
      expect(await getSetsForWorkout(workoutId)).toMatchObject([
        { exerciseId: bench, reps: 8, weightKg: 80 },
      ]),
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Logged set 1 of Bench press: 8 × 80 kg',
    )
  })

  it('adds an exercise to an empty workout and logs a set for it', async () => {
    const user = userEvent.setup()
    await addExercise('Row')
    const workoutId = await startWorkout()
    renderAt(`/workouts/${workoutId}`)

    expect(await screen.findByText('Empty workout')).toBeInTheDocument()
    expect(
      screen.getByText('No exercises yet. Add one below.'),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add' }))

    // Stored on the workout, so it stays after a reload
    await waitFor(async () =>
      expect((await getWorkout(workoutId))?.addedExerciseIds).toHaveLength(1),
    )

    const row = within(await screen.findByRole('region', { name: 'Row' }))
    await user.type(await row.findByLabelText('Reps'), '12')
    await user.type(row.getByLabelText('Weight (kg)'), '40,5')
    await user.click(row.getByRole('button', { name: 'Log set 1' }))

    await waitFor(async () =>
      expect(await getSetsForWorkout(workoutId)).toMatchObject([
        { reps: 12, weightKg: 40.5 },
      ]),
    )
    // Every exercise is shown, so there is nothing left to add
    expect(
      screen.queryByRole('form', { name: 'Add exercise to workout' }),
    ).not.toBeInTheDocument()
  })

  it('keeps exercises with logged sets after their routine changes', async () => {
    const squat = await addExercise('Squat')
    const routineId = await addRoutine('Legs', [squat])
    const workoutId = await startWorkout(routineId)
    await addSet(workoutId, squat, 5, 100)
    await removeRoutineExercise(routineId, squat)
    renderAt(`/workouts/${workoutId}`)

    expect(await exerciseNames()).toEqual(['Squat'])
    expect(
      await screen.findByRole('button', { name: 'Save set 1' }),
    ).toBeInTheDocument()
  })

  it('finishes the workout and shows the history', async () => {
    const user = userEvent.setup()
    const workoutId = await startWorkout()
    const router = renderAt(`/workouts/${workoutId}`)

    await user.click(
      await screen.findByRole('button', { name: 'Finish workout' }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'History' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/history')
  })

  it('links to the exercises page when there are no exercises', async () => {
    const workoutId = await startWorkout()
    renderAt(`/workouts/${workoutId}`)

    expect(
      await screen.findByRole('link', { name: 'Create exercises' }),
    ).toHaveAttribute('href', '/exercises')
  })
})

describe('WorkoutPage delete', () => {
  beforeEach(resetDatabase)

  it('deletes the workout and its sets after confirming', async () => {
    const user = userEvent.setup()
    const squat = await addExercise('Squat')
    const workoutId = await startWorkout()
    await addSet(workoutId, squat, 5, 100)
    const router = renderAt(`/workouts/${workoutId}`)

    await user.click(
      await screen.findByRole('button', { name: 'Delete workout' }),
    )
    expect(
      screen.getByText('Delete this workout and its 1 set?'),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Delete this workout for good' }),
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'History' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/history')
    expect(await getWorkout(workoutId)).toBeUndefined()
    expect(await getSetsForWorkout(workoutId)).toEqual([])
  })
})
