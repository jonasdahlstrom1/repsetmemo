import type { ButtonHTMLAttributes, Ref } from 'react'
import styles from './Button.module.css'

/** Visual style of a button. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger'

/** Props for {@link Button}: all native button props plus a variant. */
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Defaults to "primary". */
  variant?: ButtonVariant
  /** Ref to the button, e.g. to move focus back to it. */
  ref?: Ref<HTMLButtonElement>
}

/**
 * A button with at least a 44×44 px touch target. Defaults to
 * `type="button"`, so it never submits a form by accident.
 *
 * @param props - Native button props and an optional variant.
 * @returns The button element.
 */
export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  const classes = [styles.button, styles[variant], className]
    .filter(Boolean)
    .join(' ')
  return <button type={type} className={classes} {...props} />
}
