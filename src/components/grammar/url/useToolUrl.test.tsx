// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import type { ReactNode } from 'react'
import { useToolStepParam, useToolUrlParam, withToolParam } from './useToolUrl'

const wrap = (entry: string) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={[entry]}>{children}</MemoryRouter>
  }

describe('withToolParam', () => {
  it('sets, replaces and removes one key and keeps the others', () => {
    expect(withToolParam('?tab=x', 'view', 'architect')).toBe('?tab=x&view=architect')
    expect(withToolParam('?view=a&mode=edit', 'view', 'b')).toBe('?view=b&mode=edit')
    expect(withToolParam('?view=a', 'view', null)).toBe('')
  })
})

describe('useToolUrlParam', () => {
  it('reads an allowed value and falls back to null for an unknown one', () => {
    const { result } = renderHook(() => useToolUrlParam('view', ['business', 'architect']), {
      wrapper: wrap('/t?view=architect'),
    })
    expect(result.current[0]).toBe('architect')
    const view = renderHook(() => useToolUrlParam('view', ['business', 'architect']), {
      wrapper: wrap('/t?view=ghost'),
    })
    expect(view.result.current[0]).toBeNull()
  })

  it('writes the key into the address and removes it for null', () => {
    const { result } = renderHook(
      () => ({ p: useToolUrlParam('mode', ['edit', 'preview']), loc: useLocation() }),
      { wrapper: wrap('/t?x=1') }
    )
    act(() => result.current.p[1]('preview'))
    expect(result.current.loc.search).toBe('?x=1&mode=preview')
    act(() => result.current.p[1](null))
    expect(result.current.loc.search).toBe('?x=1')
  })
})

describe('useToolStepParam', () => {
  it('is 1-based, has no key for step 1 and stays inside the range', () => {
    const { result } = renderHook(() => ({ s: useToolStepParam(3), loc: useLocation() }), {
      wrapper: wrap('/t?step=9'),
    })
    expect(result.current.s[0]).toBe(3)
    act(() => result.current.s[1](2))
    expect(result.current.loc.search).toBe('?step=2')
    act(() => result.current.s[1](1))
    expect(result.current.loc.search).toBe('')
  })
})
