import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TextField, type TextFieldProps } from './TextField'

/**
 * Renders a TextField that keeps its own value, like a real parent.
 *
 * @param props - Props other than value and onChange.
 * @returns The change spy.
 */
function renderControlled(props: Omit<TextFieldProps, 'value' | 'onChange'>) {
  const onChange = vi.fn()
  /** Test parent that owns the value. */
  function Parent() {
    const [value, setValue] = useState('')
    return (
      <TextField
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

describe('TextField', () => {
  it('is labelled and reports typed text', async () => {
    const onChange = renderControlled({ label: 'Exercise name' })

    await userEvent.type(screen.getByLabelText('Exercise name'), 'Squat')

    expect(onChange).toHaveBeenLastCalledWith('Squat')
    expect(screen.getByLabelText('Exercise name')).toHaveValue('Squat')
  })

  it('keeps a hidden label as the accessible name', () => {
    renderControlled({ label: 'New name for Squat', hideLabel: true })

    const label = screen.getByText('New name for Squat')
    expect(label).toHaveClass('visually-hidden')
    expect(
      screen.getByRole('textbox', { name: 'New name for Squat' }),
    ).toBeInTheDocument()
  })

  it('shows an error and links it to the field', () => {
    renderControlled({
      label: 'Exercise name',
      error: 'Name must not be empty',
    })

    const input = screen.getByLabelText('Exercise name')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Name must not be empty')
  })

  it('is not marked invalid without an error', () => {
    renderControlled({ label: 'Exercise name' })

    expect(screen.getByLabelText('Exercise name')).not.toHaveAttribute(
      'aria-invalid',
    )
  })

  it('focuses on appearing and forwards key presses and the ref', async () => {
    const onKeyDown = vi.fn()
    const ref = createRef<HTMLInputElement>()
    render(
      <TextField
        label="Name"
        value=""
        onChange={vi.fn()}
        autoFocus
        onKeyDown={onKeyDown}
        ref={ref}
      />,
    )

    expect(screen.getByLabelText('Name')).toHaveFocus()
    expect(ref.current).toBe(screen.getByLabelText('Name'))
    await userEvent.keyboard('{Escape}')
    expect(onKeyDown).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'Escape' }),
    )
  })
})
