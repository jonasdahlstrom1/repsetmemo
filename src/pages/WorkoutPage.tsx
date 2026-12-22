import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ConfirmDeleteButton } from '../components/ConfirmDeleteButton/ConfirmDeleteButton'
import { Button } from '../components/Button/Button'
import { AddRoutineExerciseForm } from '../components/AddRoutineExerciseForm/AddRoutineExerciseForm'
import { WorkoutExercise } from '../components/WorkoutExercise/WorkoutExercise'
import { useExercises } from '../hooks/useExercises'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRoutine } from '../hooks/useRoutines'
import { useWorkoutSets } from '../hooks/useSets'
import { addWorkoutExercise, deleteWorkout } from '../db/workouts'
import { useWorkout } from '../hooks/useWorkouts'
import type { Exercise, Routine, Workout, WorkoutSet } from '../types/models'
import { formatCount } from '../utils/formatCount'
import { formatWorkoutDate } from '../utils/formatWorkoutDate'
import { workoutExerciseIds } from '../utils/workoutExerciseIds'
import { workoutTitle } from '../utils/workoutSummary'
import styles from './WorkoutPage.module.css'

/**
 * Logs sets during a workout (route `/workouts/:id`): one section per
 * exercise, from the routine it was started from and any added on the
 * page, and buttons to finish or delete it. Shows "not found" for an
 * unknown or invalid id. Changes are announced in a status region.
 *
 * @returns The workout page.
 */
export function WorkoutPage() {
  usePageTitle('Workout')
  const params = useParams()
  const id = Number(params.id)
  const workout = useWorkout(id)
  const sets = useWorkoutSets(id)
  const exercises = useExercises()
  // NaN for an empty workout, which the hook turns into null
  const routine = useRoutine(workout?.routineId ?? Number.NaN)
  const [status, setStatus] = useState('')

  const loading =
    workout === undefined ||
    sets === undefined ||
    exercises === undefined ||
    routine === undefined

  return (
    <div className={styles.page}>
      <h1>Workout</h1>
      <p role="status" className="visually-hidden">
        {status}
      </p>
      {workout === null ? (
        <p className={styles.message}>
          Workout not found.{' '}
          <Link to="/" className="text-link">
            Start a new workout
          </Link>
        </p>
      ) : loading ? (
        <p className={styles.message}>Loading…</p>
      ) : (
        <WorkoutLog
          key={workout.id}
          workout={workout}
          routine={routine}
          sets={sets}
          exercises={exercises}
          onStatus={setStatus}
        />
      )}
    </div>
  )
}

interface WorkoutLogProps {
  workout: Workout
  /** The routine it was started from, or null for none or a deleted one. */
  routine: Routine | null
  /** All sets logged in the workout. */
  sets: WorkoutSet[]
  /** All exercises, to look up names and offer the ones not yet shown. */
  exercises: Exercise[]
  /** Called with a short message to announce. */
  onStatus: (message: string) => void
}

/**
 * The log for a loaded workout. Exercises added on the page are stored on
 * the workout, so they stay after a reload even before a set is logged.
 *
 * @param props - The workout, its routine, sets, all exercises and the status callback.
 * @returns The workout sections.
 */
function WorkoutLog({
  workout,
  routine,
  sets,
  exercises,
  onStatus,
}: WorkoutLogProps) {
  const navigate = useNavigate()
  const names = new Map(
    exercises.map((exercise) => [exercise.id, exercise.name]),
  )
  const exerciseIds = workoutExerciseIds(
    routine?.exerciseIds ?? [],
    sets,
    workout.addedExerciseIds ?? [],
  )
  const available = exercises.filter(
    (exercise) => !exerciseIds.includes(exercise.id),
  )
  const title = workoutTitle(workout, routine)

  /**
   * Adds an exercise to the workout.
   *
   * @param exerciseId - The exercise to add.
   * @returns A promise that rejects if saving fails, for the add form.
   */
  async function handleAdd(exerciseId: number): Promise<void> {
    await addWorkoutExercise(workout.id, exerciseId)
    onStatus(`Added ${names.get(exerciseId)}`)
  }

  /** Deletes the workout and its sets, then shows the history. */
  async function handleDelete(): Promise<void> {
    await deleteWorkout(workout.id)
    navigate('/history')
  }

  return (
    <>
      <p className={styles.summary}>
        <span className={styles.title}>{title}</span>{' '}
        <span className={styles.date}>{formatWorkoutDate(workout.date)}</span>
      </p>
      {exerciseIds.length === 0 ? (
        <p className={styles.message}>No exercises yet. Add one below.</p>
      ) : (
        exerciseIds.map((exerciseId) => (
          <WorkoutExercise
            key={exerciseId}
            workoutId={workout.id}
            exerciseId={exerciseId}
            name={names.get(exerciseId) ?? 'Unknown exercise'}
            sets={sets.filter((set) => set.exerciseId === exerciseId)}
            onStatus={onStatus}
          />
        ))
      )}
      <Button
        variant="secondary"
        className={styles.finish}
        onClick={() => navigate('/history')}
      >
        Finish workout
      </Button>
      <ConfirmDeleteButton
        label="Delete workout"
        question={
          sets.length === 0
            ? 'Delete this empty workout?'
            : `Delete this workout and its ${formatCount(sets.length, 'set')}?`
        }
        confirmLabel="Delete this workout for good"
        onDelete={handleDelete}
      />
      {exercises.length === 0 ? (
        <p className={styles.footerMessage}>
          You have no exercises yet.{' '}
          <Link to="/exercises" className="text-link">
            Create exercises
          </Link>
        </p>
      ) : (
        available.length > 0 && (
          <AddRoutineExerciseForm
            exercises={available}
            onAdd={handleAdd}
            formLabel="Add exercise to workout"
          />
        )
      )}
    </>
  )
}
