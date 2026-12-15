import { useRef, useState } from 'react'
import { AddExerciseForm } from '../components/AddExerciseForm/AddExerciseForm'
import { ExerciseItem } from '../components/ExerciseItem/ExerciseItem'
import { useExercises } from '../hooks/useExercises'
import { usePageTitle } from '../hooks/usePageTitle'
import styles from './ExercisesPage.module.css'

/**
 * Lists exercises and lets the user add, rename and delete them. The add
 * form sits at the bottom, within thumb reach. Changes are announced to
 * screen readers in a status region.
 *
 * @returns The exercises page.
 */
export function ExercisesPage() {
  usePageTitle('Exercises')
  const exercises = useExercises()
  const [status, setStatus] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)

  /**
   * Announces a deletion and moves focus to the heading, since the row
   * that had focus is gone. The heading is used rather than a field so a
   * phone keyboard does not open.
   *
   * @param message - What was deleted, e.g. "Deleted Squat".
   */
  function handleDeleted(message: string): void {
    setStatus(message)
    headingRef.current?.focus()
  }

  return (
    <div className={styles.page}>
      <h1 ref={headingRef} tabIndex={-1}>
        Exercises
      </h1>
      <p role="status" className="visually-hidden">
        {status}
      </p>
      {exercises === undefined ? (
        <p className={styles.message}>Loading…</p>
      ) : exercises.length === 0 ? (
        <p className={styles.message}>
          No exercises yet. Add your first one below.
        </p>
      ) : (
        <ul className={styles.list} aria-label="Exercises">
          {exercises.map((exercise) => (
            <ExerciseItem
              // Only the id: the row must survive a rename to keep focus
              key={exercise.id}
              exercise={exercise}
              onRenamed={setStatus}
              onDeleted={handleDeleted}
            />
          ))}
        </ul>
      )}
      <AddExerciseForm onAdded={setStatus} />
    </div>
  )
}
