import { Link } from 'react-router'
import { WorkoutList } from '../components/WorkoutList/WorkoutList'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRoutines } from '../hooks/useRoutines'
import { useWorkoutSetCounts } from '../hooks/useSets'
import { useWorkouts } from '../hooks/useWorkouts'
import styles from './HistoryPage.module.css'

/**
 * Lists every workout, newest first, each linking to the workout to see
 * or change its sets.
 *
 * @returns The history page.
 */
export function HistoryPage() {
  usePageTitle('History')
  const workouts = useWorkouts()
  const routines = useRoutines()
  const counts = useWorkoutSetCounts()

  return (
    <div className={styles.page}>
      <h1>History</h1>
      {workouts === undefined ||
      routines === undefined ||
      counts === undefined ? (
        <p className={styles.message}>Loading…</p>
      ) : workouts.length === 0 ? (
        <p className={styles.message}>
          No workouts yet.{' '}
          <Link to="/" className="text-link">
            Start one
          </Link>
        </p>
      ) : (
        <WorkoutList
          label="Workouts"
          workouts={workouts}
          routines={routines}
          counts={counts}
        />
      )}
    </div>
  )
}
