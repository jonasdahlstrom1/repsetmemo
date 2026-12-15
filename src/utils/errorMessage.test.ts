import { describe, expect, it } from 'vitest'
import { errorMessage, FALLBACK_ERROR } from './errorMessage'

describe('errorMessage', () => {
  it('returns the message of an Error', () => {
    expect(errorMessage(new Error('Name must not be empty'))).toBe(
      'Name must not be empty',
    )
  })

  it.each([new Error(''), 'oops', undefined, { message: 'not an Error' }])(
    'falls back to a general text for %s',
    (value) => {
      expect(errorMessage(value)).toBe(FALLBACK_ERROR)
    },
  )
})
