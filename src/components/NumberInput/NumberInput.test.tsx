import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { NumberInput, type NumberInputProps } from './NumberInput'

/**
 * Renders a NumberInput that keeps its own value, like a real parent.
 *
 * @param props - Props other than value and onChange.
 * @returns The change spy.
 */
function renderControlled(props: Omit<NumberInputProps, 'value' | 'onChange'>) {
  const onChange = vi.fn()
  /** Test parent that owns the value. */
  function Parent() {
    const [value, setValue] = useState('')
    return (
      <NumberInput
        {...props}
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
    )
  }
  render(<Parent />)
  return onChange
}

describe('NumberInput', () => {
  it('opens the number pad for reps', () => {
    renderControlled({ label: 'Reps', kind: 'reps' })

    expect(screen.getByLabelText('Reps')).toHaveAttribute(
      'inputmode',
      'numeric',
    )
  })

  it('opens the decimal pad and shows kg for weight', () => {
    renderControlled({ label: 'Weight', kind: 'weight' })

    expect(screen.getByLabelText('Weight (kg)')).toHaveAttribute(
      'inputmode',
      'decimal',
    )
    expect(screen.getByText('kg')).toBeInTheDocument()
  })

  it('includes the kg unit in the accessible name for weight only', () => {
    renderControlled({ label: 'Weight', kind: 'weight' })
    renderControlled({ label: 'Reps', kind: 'reps' })

    expect(
      screen.getByRole('textbox', { name: 'Weight (kg)' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Reps' })).toBeInTheDocument()
  })

  it('reports the raw text, including a decimal comma', async () => {
    const onChange = renderControlled({ label: 'Weight', kind: 'weight' })

    await userEvent.type(screen.getByLabelText('Weight (kg)'), '62,5')

    expect(onChange).toHaveBeenLastCalledWith('62,5')
    expect(screen.getByLabelText('Weight (kg)')).toHaveValue('62,5')
  })

  it('shows an error and links it to the field', () => {
    renderControlled({ label: 'Reps', kind: 'reps', error: 'Enter reps' })

    const input = screen.getByLabelText('Reps')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter reps')
  })

  it('is not marked invalid without an error', () => {
    renderControlled({ label: 'Reps', kind: 'reps' })

    expect(screen.getByLabelText('Reps')).not.toHaveAttribute('aria-invalid')
  })
})
