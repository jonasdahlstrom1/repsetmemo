import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { AddRoutineExerciseForm } from '../components/AddRoutineExerciseForm/AddRoutineExerciseForm'
import { ConfirmDeleteButton } from '../components/ConfirmDeleteButton/ConfirmDeleteButton'
import { RenameRoutineForm } from '../components/RenameRoutineForm/RenameRoutineForm'
import {
  RoutineExerciseItem,
  type RoutineExerciseAction,
} from '../components/RoutineExerciseItem/RoutineExerciseItem'
import {
  addRoutineExercise,
  deleteRoutine,
  moveRoutineExercise,
  removeRoutineExercise,
} from '../db/routines'
import { useExercises } from '../hooks/useExercises'
import { usePageTitle } from '../hooks/usePageTitle'
import { useRoutine } from '../hooks/useRoutines'
import type { Exercise, Routine } from '../types/models'
import { errorMessage } from '../utils/errorMessage'
import styles from './RoutineEditPage.module.css'

/**
 * Edits one routine (route `/routines/:id`): its name, which exercises it
 * has and in which order, and deleting it. Shows "not found" for an
 * unknown or invalid id. Changes are announced in a status region.
 *
 * @returns The routine edit page.
 */
export function RoutineEditPage() {
  usePageTitle('Edit routine')
  const params = useParams()
  const routine = useRoutine(Number(params.id))
  const exercises = useExercises()
  const [status, setStatus] = useState('')

  return (
    <div className={styles.page}>
      <Link to="/routines" className={styles.back}>
        ‹ All routines
      </Link>
      <h1>Edit routine</h1>
      <p role="status" className="visually-hidden">
        {status}
      </p>
      {routine === undefined || exercises === undefined ? (
        <p className={styles.message}>Loading…</p>
      ) : routine === null ? (
        <p className={styles.message}>Routine not found.</p>
      ) : (
        <RoutineEditor
          // A new routine starts with fresh form state
          key={routine.id}
          routine={routine}
          exercises={exercises}
          onStatus={setStatus}
        />
      )}
    </div>
  )
}

interface RoutineEditorProps {
  routine: Routine
  /** All exercises, to look up names and offer the ones not yet added. */
  exercises: Exercise[]
  /** Called with a short message to announce, e.g. "Added Squat". */
  onStatus: (message: string) => void
}

/** A button in a routine row to focus once the list has been updated. */
interface PendingFocus {
  exerciseId: number
  action: RoutineExerciseAction
}

/**
 * The editor for a loaded routine. After a move, focus stays on the moved
 * exercise's button (or its other move button at the top or bottom).
 * After a removal, focus moves to the list heading.
 *
 * @param props - The routine, all exercises and the status callback.
 * @returns The editor sections.
 */
function RoutineEditor({ routine, exercises, onStatus }: RoutineEditorProps) {
  const navigate = useNavigate()
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const pendingFocus = useRef<PendingFocus | null>(null)
  const [error, setError] = useState<string>()

  const names = new Map(
    exercises.map((exercise) => [exercise.id, exercise.name]),
  )
  const available = exercises.filter(
    (exercise) => !routine.exerciseIds.includes(exercise.id),
  )
  const { exerciseIds } = routine

  useEffect(() => {
    const pending = pendingFocus.current
    if (!pending) {
      return
    }
    pendingFocus.current = null
    const target = findFocusTarget(listRef.current, pending)
    if (target) {
      target.focus()
    } else {
      headingRef.current?.focus()
    }
  }, [exerciseIds])

  /**
   * Runs one change to the routine's exercises, then announces it. Each
   * change reads the stored order itself, so quick taps never work on an
   * outdated list and none of them is dropped.
   *
   * @param change - Starts the change in the data layer.
   * @param message - What to announce when saved.
   * @param focus - The button to focus after the list updates, if any.
   * @returns A promise that rejects if saving fails.
   */
  async function save(
    change: () => Promise<void>,
    message: string,
    focus: PendingFocus | null,
  ): Promise<void> {
    if (focus) {
      pendingFocus.current = focus
    }
    try {
      await change()
      setError(undefined)
      onStatus(message)
    } catch (caught) {
      if (focus && pendingFocus.current === focus) {
        pendingFocus.current = null
      }
      throw caught
    }
  }

  /**
   * Runs a change and shows its error below the list if it fails.
   *
   * @param change - The change to run.
   */
  function runChange(change: Promise<void>): void {
    change.catch((caught: unknown) => setError(errorMessage(caught)))
  }

  /**
   * Moves the exercise at a position one step up or down.
   *
   * @param index - The exercise's position, from 0.
   * @param offset - -1 for up, 1 for down.
   */
  function handleMove(index: number, offset: -1 | 1): void {
    const exerciseId = exerciseIds[index]
    const name = names.get(exerciseId)
    runChange(
      save(
        () => moveRoutineExercise(routine.id, exerciseId, offset),
        `Moved ${name} to position ${index + offset + 1} of ${exerciseIds.length}`,
        { exerciseId, action: offset < 0 ? 'up' : 'down' },
      ),
    )
  }

  /**
   * Removes an exercise from the routine.
   *
   * @param exerciseId - The exercise to remove.
   */
  function handleRemove(exerciseId: number): void {
    runChange(
      save(
        () => removeRoutineExercise(routine.id, exerciseId),
        `Removed ${names.get(exerciseId)}`,
        { exerciseId, action: 'remove' },
      ),
    )
  }

  /**
   * Adds an exercise at the end of the routine.
   *
   * @param exerciseId - The exercise to add.
   * @returns A promise that rejects if saving fails, for the form to show.
   */
  function handleAdd(exerciseId: number): Promise<void> {
    return save(
      () => addRoutineExercise(routine.id, exerciseId),
      `Added ${names.get(exerciseId)}`,
      null,
    )
  }

  /** Deletes the routine and returns to the routines list. */
  async function handleDelete(): Promise<void> {
    await deleteRoutine(routine.id)
    navigate('/routines')
  }

  return (
    <>
      <RenameRoutineForm routine={routine} onRenamed={onStatus} />
      <section aria-labelledby={headingId} className={styles.section}>
        <h2 id={headingId} ref={headingRef} tabIndex={-1}>
          Exercises
        </h2>
        {exerciseIds.length === 0 ? (
          <p className={styles.message}>No exercises yet. Add them below.</p>
        ) : (
          <ol ref={listRef} className={styles.list} aria-labelledby={headingId}>
            {exerciseIds.map((exerciseId, index) => (
              <RoutineExerciseItem
                key={exerciseId}
                exerciseId={exerciseId}
                name={names.get(exerciseId) ?? 'Unknown exercise'}
                position={index + 1}
                isFirst={index === 0}
                isLast={index === exerciseIds.length - 1}
                onMove={(offset) => handleMove(index, offset)}
                onRemove={() => handleRemove(exerciseId)}
              />
            ))}
          </ol>
        )}
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </section>
      <ConfirmDeleteButton
        label="Delete routine"
        question={`Delete ${routine.name}? Workouts started from it are kept.`}
        confirmLabel={`Delete ${routine.name} for good`}
        onDelete={handleDelete}
      />
      {exercises.length === 0 ? (
        <p className={styles.footerMessage}>
          You have no exercises yet.{' '}
          <Link to="/exercises" className="text-link">
            Create exercises
          </Link>
        </p>
      ) : available.length === 0 ? (
        <p className={styles.footerMessage}>
          All your exercises are in this routine.
        </p>
      ) : (
        <AddRoutineExerciseForm exercises={available} onAdd={handleAdd} />
      )}
    </>
  )
}

/**
 * Finds the button to focus in a routine row after the list has updated.
 * A move button that became disabled (at the top or bottom) falls back to
 * the other move button.
 *
 * @param list - The routine's exercise list, if it is shown.
 * @param pending - The exercise and the button that was used.
 * @returns The button to focus, or undefined if the row is gone.
 */
function findFocusTarget(
  list: HTMLOListElement | null,
  pending: PendingFocus,
): HTMLButtonElement | undefined {
  const row = list?.querySelector(`[data-exercise-id="${pending.exerciseId}"]`)
  if (!row) {
    return undefined
  }
  const order: RoutineExerciseAction[] =
    pending.action === 'down' ? ['down', 'up'] : ['up', 'down']
  const candidates = pending.action === 'remove' ? ['remove'] : order
  for (const action of candidates) {
    const button = row.querySelector<HTMLButtonElement>(
      `[data-action="${action}"]`,
    )
    if (button && !button.disabled) {
      return button
    }
  }
  return undefined
}
