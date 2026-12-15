import { useId } from 'react'
import styles from './NumberInput.module.css'

/** Props for {@link NumberInput}. */
export interface NumberInputProps {
  /** Visible label, e.g. "Reps". */
  label: string
  /** "reps" shows a number pad, "weight" a decimal pad and a kg unit. */
  kind: 'reps' | 'weight'
  /** The raw text, so partial input like "62," is kept while typing. */
  value: string
  /** Called with the new raw text on every change. */
  onChange: (value: string) => void
  /** Error message shown below the field; marks the field invalid. */
  error?: string
}

/**
 * A labelled text field for reps or weight that opens the right keyboard
 * on phones. For weight, the accessible name includes the unit, e.g.
 * "Weight (kg)". Parsing is left to the caller (see `utils/parseSetInput`).
 *
 * @param props - Label, kind, value, change handler and optional error.
 * @returns The labelled input.
 */
export function NumberInput({
  label,
  kind,
  value,
  onChange,
  error,
}: NumberInputProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {kind === 'weight' && (
          // The visible "kg" is decorative, so the unit is part of the name.
          // The space sits outside the span: whitespace inside it is trimmed.
          <>
            {' '}
            <span className={styles.visuallyHidden}>(kg)</span>
          </>
        )}
      </label>
      <div className={styles.control}>
        <input
          id={id}
          className={styles.input}
          type="text"
          inputMode={kind === 'reps' ? 'numeric' : 'decimal'}
          autoComplete="off"
          enterKeyHint="done"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        {kind === 'weight' && (
          <span className={styles.unit} aria-hidden="true">
            kg
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
