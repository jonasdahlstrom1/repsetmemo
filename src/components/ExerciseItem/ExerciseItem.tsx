import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { deleteExercise, renameExercise } from '../../db/exercises'
import type { Exercise } from '../../types/models'
import { errorMessage } from '../../utils/errorMessage'
import { Button } from '../Button/Button'
import { TextField } from '../TextField/TextField'
import styles from './ExerciseItem.module.css'

/** Props for {@link ExerciseItem}. */
export interface ExerciseItemProps {
  /** The exercise shown in the row. */
  exercise: Exercise
  /** Called with a short message after a rename, e.g. for a status region. */
  onRenamed?: (message: string) => void
  /** Called with a short message after the exercise has been deleted. */
  onDeleted?: (message: string) => void
}

type Mode = 'view' | 'rename' | 'confirmDelete'

/**
 * One exercise in a list. Shows the name with Rename and Delete; Rename
 * swaps in a name field, and Delete asks for confirmation in the row.
 * Errors from the data layer (duplicate name, logged sets) are shown in
 * the row.
 *
 * @param props - The exercise and optional callbacks after a change.
 * @returns The list item.
 */
export function ExerciseItem({
  exercise,
  onRenamed,
  onDeleted,
}: ExerciseItemProps) {
  const [mode, setMode] = useState<Mode>('view')
  const [draft, setDraft] = useState(exercise.name)
  const [fieldError, setFieldError] = useState<string>()
  const [rowError, setRowError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const renameButtonRef = useRef<HTMLButtonElement>(null)
  const cancelDeleteRef = useRef<HTMLButtonElement>(null)
  const returnFocusToRename = useRef(false)

  useEffect(() => {
    if (mode === 'confirmDelete') {
      cancelDeleteRef.current?.focus()
    } else if (mode === 'view' && returnFocusToRename.current) {
      returnFocusToRename.current = false
      renameButtonRef.current?.focus()
    }
  }, [mode])

  /** Opens the name field, prefilled with the current name. */
  function startRename(): void {
    setDraft(exercise.name)
    setFieldError(undefined)
    setRowError(undefined)
    setMode('rename')
  }

  /** Goes back to showing the name, with focus on the Rename button. */
  function backToView(): void {
    returnFocusToRename.current = true
    setMode('view')
  }

  /**
   * Saves the new name, or shows why it cannot be used.
   *
   * @param event - The form submit event.
   */
  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) {
      return
    }
    if (draft === exercise.name) {
      backToView()
      return
    }
    setBusy(true)
    try {
      await renameExercise(exercise.id, draft)
      onRenamed?.(`Renamed to ${draft.trim()}`)
      backToView()
    } catch (error) {
      setFieldError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  /** Deletes the exercise, or shows why it cannot be deleted. */
  async function handleDelete() {
    if (busy) {
      return
    }
    setBusy(true)
    try {
      await deleteExercise(exercise.id)
      onDeleted?.(`Deleted ${exercise.name}`)
    } catch (error) {
      setRowError(errorMessage(error))
      setBusy(false)
      backToView()
    }
  }

  /**
   * Cancels renaming or deleting with the Escape key. Ignored while a save
   * or delete is running, so its error is not hidden when it fails.
   *
   * @param event - The key event.
   */
  function handleEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !busy) {
      event.preventDefault()
      backToView()
    }
  }

  return (
    <li className={styles.item}>
      {mode === 'rename' ? (
        <form className={styles.renameForm} onSubmit={handleRename} noValidate>
          <TextField
            label={`New name for ${exercise.name}`}
            hideLabel
            value={draft}
            onChange={setDraft}
            error={fieldError}
            autoFocus
            enterKeyHint="done"
            onKeyDown={handleEscape}
          />
          <div className={styles.actions}>
            <Button type="submit" disabled={busy}>
              Save
            </Button>
            <Button variant="secondary" onClick={backToView} disabled={busy}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className={styles.row} onKeyDown={handleEscape}>
          <span className={styles.name}>
            {mode === 'confirmDelete'
              ? `Delete ${exercise.name}?`
              : exercise.name}
          </span>
          {mode === 'confirmDelete' ? (
            <div className={styles.actions}>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={busy}
                aria-label={`Delete ${exercise.name} for good`}
              >
                Delete
              </Button>
              <Button
                ref={cancelDeleteRef}
                variant="secondary"
                onClick={backToView}
                disabled={busy}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className={styles.actions}>
              <Button
                ref={renameButtonRef}
                variant="secondary"
                onClick={startRename}
                aria-label={`Rename ${exercise.name}`}
              >
                Rename
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setRowError(undefined)
                  setMode('confirmDelete')
                }}
                aria-label={`Delete ${exercise.name}`}
              >
                Delete
              </Button>
            </div>
          )}
        </div>
      )}
      {rowError && (
        <p role="alert" className={styles.error}>
          {rowError}
        </p>
      )}
    </li>
  )
}
