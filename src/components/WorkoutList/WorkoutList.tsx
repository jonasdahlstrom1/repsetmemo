import { Link } from 'react-router'
import type { WorkoutSetCount } from '../../db/sets'
import type { Routine, Workout } from '../../types/models'
import { formatWorkoutDate } from '../../utils/formatWorkoutDate'
import { formatSetCount, workoutTitle } from '../../utils/workoutSummary'
import styles from './WorkoutList.module.css'

/** Props for {@link WorkoutList}. */
export interface WorkoutListProps {
  /** The workouts to list, in display order. */
  workouts: Workout[]
  /** All routines, to name each workout. */
  routines: Routine[]
  /** Logged sets and exercises by workout id. */
  counts: Map<number, WorkoutSetCount>
  /** Accessible name of the list, e.g. "Workouts". */
  label: string
}

/**
 * A list of workouts. Each row links to the workout and shows its routine,
 * date and what was logged.
 *
 * @param props - The workouts, routines, set counts and the list name.
 * @returns The list.
 */
export function WorkoutList({
  workouts,
  routines,
  counts,
  label,
}: WorkoutListProps) {
  const routinesById = new Map(routines.map((routine) => [routine.id, routine]))
  return (
    <ul className={styles.list} aria-label={label}>
      {workouts.map((workout) => (
        <li key={workout.id}>
          <Link to={`/workouts/${workout.id}`} className={styles.workout}>
            <span className={styles.text}>
              <span className={styles.title}>
                {workoutTitle(
                  workout,
                  workout.routineId === undefined
                    ? null
                    : routinesById.get(workout.routineId),
                )}
              </span>{' '}
              <span className={styles.date}>
                {formatWorkoutDate(workout.date)}
              </span>
            </span>{' '}
            <span className={styles.summary}>
              {formatSetCount(counts.get(workout.id))}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
