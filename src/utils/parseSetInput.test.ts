import { describe, expect, it } from 'vitest'
import { parseReps, parseWeightKg } from './parseSetInput'

describe('parseReps', () => {
  it.each([
    ['8', 8],
    [' 12 ', 12],
  ])('parses %j', (text, expected) => {
    expect(parseReps(text)).toBe(expected)
  })

  it.each(['', '0', '-3', '2.5', '8a', '1e2'])('rejects %j', (text) => {
    expect(parseReps(text)).toBeUndefined()
  })
})

describe('parseWeightKg', () => {
  it.each([
    ['100', 100],
    ['0', 0],
    ['62.5', 62.5],
    ['62,5', 62.5],
    [' 40 ', 40],
  ])('parses %j', (text, expected) => {
    expect(parseWeightKg(text)).toBe(expected)
  })

  it.each(['', '-5', '62,5,0', '62.', 'abc', '1e2'])('rejects %j', (text) => {
    expect(parseWeightKg(text)).toBeUndefined()
  })
})
