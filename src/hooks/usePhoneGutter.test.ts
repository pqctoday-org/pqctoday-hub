// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'

const mockShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('./useIsMobileShell', () => ({ useIsMobileShell: mockShell }))

import { usePhoneGutter, PHONE_GUTTER_CLASS } from './usePhoneGutter'

describe('usePhoneGutter', () => {
  beforeEach(() => mockShell.mockReturnValue(false))

  it('is empty above the phone breakpoint', () => {
    expect(renderHook(() => usePhoneGutter()).result.current).toBe('')
  })

  it('gives the page a 16 px side gutter in the phone shell', () => {
    mockShell.mockReturnValue(true)
    const { result } = renderHook(() => usePhoneGutter())
    expect(result.current).toBe(PHONE_GUTTER_CLASS)
    expect(result.current).toContain('px-4')
  })

  it('stays empty for an embedded page even in the phone shell', () => {
    mockShell.mockReturnValue(true)
    expect(renderHook(() => usePhoneGutter(true)).result.current).toBe('')
  })
})
