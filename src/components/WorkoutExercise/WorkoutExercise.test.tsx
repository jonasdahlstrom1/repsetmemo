import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addExercise } from '../../db/exercises'
import { addSet, getSetsForWorkout } from '../../db/sets'
import { startWorkout } from '../../db/workouts'
import { useWorkoutSets } from '../../hooks/useSets'
import { resetDatabase } from '../../test/resetDatabase'
import { WorkoutExercise } from './WorkoutExercise'

interface HarnessProps {
  workoutId: number
  exerciseId: number
  onStatus: (message: string) => void
}

/**
 * Renders the exercise with its live sets, as the workout page does.
 *
 * @param props - The workout, the exercise and the status callback.
 * @returns The exercise, once the sets have loaded.
 */
function Harness({ workoutId, exerciseId, onStatus }: HarnessProps) {
  const sets = useWorkoutSets(workoutId)
  return sets ? (
    <WorkoutExercise
      workoutId={workoutId}
      exerciseId={exerciseId}
      name="Squat"
      sets={sets}
      onStatus={onStatus}
    />
  ) : null
}

/**
 * Creates Squat with a previous workout of 10 × 60 and 8 × 70 kg, and a
 * new workout.
 *
 * @returns The ids.
 */
async function seed() {
  const exerciseId = await addExercise('Squat')
  const previousId = await startWorkout(undefined, new Date(2026, 0, 1))
  await addSet(previousId, exerciseId, 10, 60)
  await addSet(previousId, exerciseId, 8, 70)
  const workoutId = await startWorkout()
  return { exerciseId, workoutId }
}

describe('WorkoutExercise', () => {
  beforeEach(resetDatabase)

  it('shows the last workout and prefills the first set from it', async () => {
    const { exerciseId, workoutId } = await seed()
    render(
      <Harness
        workoutId={workoutId}
        exerciseId={exerciseId}
        onStatus={vi.fn()}
      />,
    )

    expect(
      await screen.findByText('Last time: 10 × 60 kg, 8 × 70 kg'),
    ).toBeInTheDocument()
    const form = within(screen.getByRole('form', { name: 'Set 1' }))
    expect(form.getByLabelText('Reps')).toHaveValue('10')
    expect(form.getByLabelText('Weight (kg)')).toHaveValue('60')
  })

  it('logs a set with one tap, then prefills and focuses the next', async () => {
    const user = userEvent.setup()
    const onStatus = vi.fn()
    const { exerciseId, workoutId } = await seed()
    render(
      <Harness
        workoutId={workoutId}
        exerciseId={exerciseId}
        onStatus={onStatus}
      />,
    )

    await user.click(await screen.findByRole('button', { name: 'Log set 1' }))

    const next = await screen.findByRole('button', { name: 'Log set 2' })
    await waitFor(() => expect(next).toHaveFocus())
    const form = within(screen.getByRole('form', { name: 'Set 2' }))
    expect(form.getByLabelText('Reps')).toHaveValue('8')
    expect(form.getByLabelText('Weight (kg)')).toHaveValue('70')
    const [set] = await getSetsForWorkout(workoutId)
    expect(set).toMatchObject({ reps: 10, weightKg: 60 })
    expect(onStatus).toHaveBeenCalledWith('Logged set 1 of Squat: 10 × 60 kg')
  })

  it('deletes a logged set and focuses the exercise heading', async () => {
    const user = userEvent.setup()
    const { exerciseId, workoutId } = await seed()
    await addSet(workoutId, exerciseId, 5, 100)
    render(
      <Harness
        workoutId={workoutId}
        exerciseId={exerciseId}
        onStatus={vi.fn()}
      />,
    )

    await user.click(
      await screen.findByRole('button', { name: 'Delete set 1' }),
    )

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Squat' })).toHaveFocus(),
    )
    expect(await getSetsForWorkout(workoutId)).toEqual([])
  })
})
