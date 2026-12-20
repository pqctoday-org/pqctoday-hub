// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { useArrivalState } from './arrivalState'

const openAt = (pathname: string, state: unknown, key: string) =>
  renderHook(() => useArrivalState(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[{ pathname, state, key }]}>{children}</MemoryRouter>
    ),
  }).result.current

const loadedBy = (type: string) =>
  vi
    .spyOn(performance, 'getEntriesByType')
    .mockReturnValue([{ type }] as unknown as PerformanceEntryList)

beforeEach(() => sessionStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('where a lesson was opened from', () => {
  it.each([
    { journeyOrigin: 'journey' },
    { journeyOrigin: 'all-modules' },
    { learnBrowseSearch: '?mode=browse&q=acme' },
  ])('survives a refresh that lost the history state: %o', (state) => {
    loadedBy('navigate')
    expect(openAt('/learn/pki-workshop', state, 'abc')).toMatchObject(state)
    loadedBy('reload')
    expect(openAt('/learn/pki-workshop', null, 'default')).toMatchObject(state)
    // and a second refresh
    expect(openAt('/learn/pki-workshop', null, 'default')).toMatchObject(state)
  })

  it('is not given to another lesson, or to a page opened from a plain link', () => {
    loadedBy('navigate')
    openAt('/learn/pki-workshop', { journeyOrigin: 'journey' }, 'abc')
    expect(openAt('/learn/pki-workshop', null, 'default')).toEqual({})
    expect(openAt('/learn/pki-workshop', null, 'xyz')).toEqual({})
    loadedBy('reload')
    expect(openAt('/learn/tls-basics', null, 'default')).toEqual({})
  })

  it('reads a damaged stored value as no place', () => {
    sessionStorage.setItem('pqc-lesson-arrival', '{broken')
    loadedBy('reload')
    expect(openAt('/learn/pki-workshop', null, 'default')).toEqual({})
  })
})
