import { Link, useNavigate } from 'react-router'
import { AddRoutineForm } from '../components/AddRoutineForm/AddRoutineForm'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRoutines } from '../hooks/useRoutines'
import { formatExerciseCount } from '../utils/formatExerciseCount'
import styles from './RoutinesPage.module.css'

/**
 * Lists routines, each linking to its edit page, with a form at the
 * bottom to create a new one. A new routine opens straight away, so its
 * exercises can be added. Also links to the exercises page, which belongs
 * to this section.
 *
 * @returns The routines page.
 */
export function RoutinesPage() {
  usePageTitle('Routines')
  const routines = useRoutines()
  const navigate = useNavigate()

  return (
    <div className={styles.page}>
      <h1>Routines</h1>
      <p>
        <Link to="/exercises" className={styles.exercisesLink}>
          Manage exercises
        </Link>
      </p>
      {routines === undefined ? (
        <p className={styles.message}>Loading…</p>
      ) : routines.length === 0 ? (
        <p className={styles.message}>
          No routines yet. Create your first one below.
        </p>
      ) : (
        <ul className={styles.list} aria-label="Routines">
          {routines.map((routine) => (
            <li key={routine.id}>
              <Link to={`/routines/${routine.id}`} className={styles.routine}>
                <span className={styles.name}>{routine.name}</span>
                <span className={styles.count}>
                  {formatExerciseCount(routine.exerciseIds.length)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <AddRoutineForm onAdded={(id) => navigate(`/routines/${id}`)} />
    </div>
  )
}
