import { useId, type KeyboardEvent, type Ref } from 'react'
import styles from './TextField.module.css'

/** Props for {@link TextField}. */
export interface TextFieldProps {
  /** Label text, e.g. "Exercise name". Always the field's accessible name. */
  label: string
  /** Shows the label to screen readers only, e.g. for a field in a list row. */
  hideLabel?: boolean
  /** The current text. */
  value: string
  /** Called with the new text on every change. */
  onChange: (value: string) => void
  /** Error message shown below the field; marks the field invalid. */
  error?: string
  /** Focuses the field when it appears. */
  autoFocus?: boolean
  /** The label of the Enter key on phone keyboards. */
  enterKeyHint?: 'done' | 'go' | 'next' | 'send' | 'enter'
  /** Called on key presses, e.g. to cancel with Escape. */
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void
  /** Ref to the input, e.g. to move focus back to it. */
  ref?: Ref<HTMLInputElement>
}

/**
 * A labelled single-line text field with an optional error, for names of
 * exercises and routines.
 *
 * @param props - Label, value, change handler, optional error and input options.
 * @returns The labelled input.
 */
export function TextField({
  label,
  hideLabel = false,
  value,
  onChange,
  error,
  autoFocus,
  enterKeyHint,
  onKeyDown,
  ref,
}: TextFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={styles.field}>
      <label
        htmlFor={id}
        className={hideLabel ? 'visually-hidden' : styles.label}
      >
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className={styles.input}
        type="text"
        autoComplete="off"
        // A field that appears because the user tapped e.g. Rename should
        // take focus right away.
        autoFocus={autoFocus}
        enterKeyHint={enterKeyHint}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
