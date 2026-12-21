import { describe, expect, it } from 'vitest'
import { formatCount } from './formatCount'

describe('formatCount', () => {
  it('uses the singular noun for one', () => {
    expect(formatCount(1, 'workout')).toBe('1 workout')
  })

  it('uses the plural noun for zero and more than one', () => {
    expect(formatCount(0, 'set')).toBe('0 sets')
    expect(formatCount(12, 'routine')).toBe('12 routines')
  })
})
