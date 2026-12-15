import { describe, expect, it } from 'vitest'
import { compareNames, isSameName } from './compareNames'

describe('compareNames', () => {
  it('sorts alphabetically regardless of case', () => {
    expect(['Squat', 'bench press', 'Deadlift'].sort(compareNames)).toEqual([
      'bench press',
      'Deadlift',
      'Squat',
    ])
  })

  it('sorts numbers by value', () => {
    expect(['Squat 10', 'Squat 2'].sort(compareNames)).toEqual([
      'Squat 2',
      'Squat 10',
    ])
  })
})

describe('isSameName', () => {
  it('treats names that only differ in case as the same', () => {
    expect(isSameName('Bench press', 'bench PRESS')).toBe(true)
  })

  it('treats names that differ in accents as different', () => {
    expect(isSameName('Café squat', 'Cafe squat')).toBe(false)
  })

  it('tells different names apart', () => {
    expect(isSameName('Bench press', 'Incline bench press')).toBe(false)
  })
})
