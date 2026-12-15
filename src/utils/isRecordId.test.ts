import { describe, expect, it } from 'vitest'
import { isRecordId } from './isRecordId'

describe('isRecordId', () => {
  it.each([1, 42])('accepts %d', (value) => {
    expect(isRecordId(value)).toBe(true)
  })

  it.each([0, -1, 1.5, NaN, Infinity, '1', undefined])(
    'rejects %s',
    (value) => {
      expect(isRecordId(value)).toBe(false)
    },
  )
})
