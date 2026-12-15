import { describe, expect, it } from 'vitest'
import { normalizeName } from './normalizeName'

describe('normalizeName', () => {
  it('trims surrounding whitespace', () => {
    expect(normalizeName('  Bench press ')).toBe('Bench press')
  })

  it.each(['', '   '])('rejects the empty name %j', (name) => {
    expect(() => normalizeName(name)).toThrow('Name must not be empty')
  })
})
