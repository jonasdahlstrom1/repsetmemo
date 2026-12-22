import { useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button/Button'
import { WorkoutList } from '../components/WorkoutList/WorkoutList'
import { useRoutines } from '../hooks/useRoutines'
import { usePageTitle } from '../hooks/usePageTitle'
import { useWorkoutSetCounts } from '../hooks/useSets'
import { useWorkouts } from '../hooks/useWorkouts'
import { startWorkout } from '../db/workouts'
import { errorMessage } from '../utils/errorMessage'
import styles from './HomePage.module.css'

/** How many of the latest workouts the home page shows. */
const RECENT_COUNT = 3

/**
 * Start page: the latest workouts, and buttons to start a workout from a
 * routine or an empty one, which open it for logging. The start buttons
 * sit at the bottom, within thumb reach.
 *
 * @returns The home page.
 */
export function HomePage() {
  usePageTitle()
  const routines = useRoutines()
  const navigate = useNavigate()
  const workouts = useWorkouts()
  const counts = useWorkoutSetCounts()
  const headingId = useId()
  const recentHeadingId = useId()
  // Set synchronously, so a double tap cannot start two workouts
  const starting = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  /**
   * Starts a workout and opens it, or shows why it failed.
   *
   * @param routineId - The routine to start from; omit for an empty one.
   */
  async function start(routineId?: number): Promise<void> {
    if (starting.current) {
      return
    }
    starting.current = true
    setBusy(true)
    try {
      const id = await startWorkout(routineId)
      navigate(`/workouts/${id}`)
    } catch (caught) {
      setError(errorMessage(caught))
      starting.current = false
      setBusy(false)
    }
  }

  return (
    <div className={styles.page}>
      <h1>RepSetMemo</h1>
      {workouts && workouts.length > 0 && routines && counts && (
        <section aria-labelledby={recentHeadingId} className={styles.recent}>
          <h2 id={recentHeadingId}>Recent workouts</h2>
          <WorkoutList
            label="Recent workouts"
            workouts={workouts.slice(0, RECENT_COUNT)}
            routines={routines}
            counts={counts}
          />
          <Link to="/history" className={styles.allLink}>
            See all workouts
          </Link>
        </section>
      )}
      <section aria-labelledby={headingId} className={styles.start}>
        <h2 id={headingId}>Start a workout</h2>
        {routines === undefined ? (
          <p className={styles.message}>Loading…</p>
        ) : routines.length === 0 ? (
          <p className={styles.message}>
            No routines yet.{' '}
            <Link to="/routines" className="text-link">
              Create a routine
            </Link>{' '}
            to start from it next time.
          </p>
        ) : (
          <ul className={styles.list}>
            {routines.map((routine) => (
              <li key={routine.id}>
                <Button
                  className={styles.button}
                  disabled={busy}
                  onClick={() => start(routine.id)}
                >
                  Start {routine.name}
                </Button>
              </li>
            ))}
          </ul>
        )}
        <Button
          variant="secondary"
          className={styles.button}
          disabled={busy}
          onClick={() => start()}
        >
          Start empty workout
        </Button>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </section>
    </div>
  )
}
