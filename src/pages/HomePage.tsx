import { useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button/Button'
import { useRoutines } from '../hooks/useRoutines'
import { usePageTitle } from '../hooks/usePageTitle'
import { startWorkout } from '../db/workouts'
import { errorMessage } from '../utils/errorMessage'
import styles from './HomePage.module.css'

/**
 * Start page: starts a workout from a routine or an empty one, and opens
 * it for logging. The start buttons sit at the bottom, within thumb reach.
 *
 * @returns The home page.
 */
export function HomePage() {
  usePageTitle()
  const routines = useRoutines()
  const navigate = useNavigate()
  const headingId = useId()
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
      <section aria-labelledby={headingId} className={styles.start}>
        <h2 id={headingId}>Start a workout</h2>
        {routines === undefined ? (
          <p className={styles.message}>Loading…</p>
        ) : routines.length === 0 ? (
          <p className={styles.message}>
            No routines yet. <Link to="/routines">Create a routine</Link> to
            start from it next time.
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
