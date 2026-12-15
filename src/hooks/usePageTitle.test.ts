import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { formatPageTitle, usePageTitle } from './usePageTitle'

describe('formatPageTitle', () => {
  it('adds the app name after the page title', () => {
    expect(formatPageTitle('Routines')).toBe('Routines – RepSetMemo')
  })

  it('uses the app name alone without a page title', () => {
    expect(formatPageTitle()).toBe('RepSetMemo')
  })
})

describe('usePageTitle', () => {
  it('sets the document title and follows changes', () => {
    const { rerender } = renderHook(({ title }) => usePageTitle(title), {
      initialProps: { title: 'History' },
    })
    expect(document.title).toBe('History – RepSetMemo')

    rerender({ title: 'Settings' })

    expect(document.title).toBe('Settings – RepSetMemo')
  })
})
