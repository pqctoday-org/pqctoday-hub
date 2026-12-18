// SPDX-License-Identifier: AGPL-3.0-only
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePhoneSimLayout } from './usePhoneSimLayout'

type Screen = { width: number; height: number; touch: boolean }

let current: Screen
const listeners = new Set<() => void>()

/** A small reader for the only conditions the hook uses. */
function matches(query: string): boolean {
  return query.split(' and ').every((part) => {
    const size = /\(max-(width|height): (\d+)px\)/.exec(part)
    if (size) return (size[1] === 'width' ? current.width : current.height) <= Number(size[2])
    if (part === '(pointer: coarse)') return current.touch
    throw new Error(`unexpected condition: ${part}`)
  })
}

function setScreen(screen: Screen) {
  current = screen
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return matches(query)
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
  listeners.clear()
})

describe('usePhoneSimLayout', () => {
  it.each([
    ['phone, upright', 390, 664, true, true],
    ['small phone, upright', 320, 568, true, true],
    ['phone on its side', 750, 342, true, true],
    ['large phone on its side', 844, 390, true, true],
    ['large Android phone on its side', 863, 360, true, true],
    ['tablet, upright', 768, 1024, true, false],
    ['tablet on its side', 1024, 768, true, false],
    ['short desktop window with a mouse', 1280, 550, false, false],
    ['narrow, short desktop window with a mouse', 900, 500, false, false],
    ['desktop', 1280, 800, false, false],
  ])('%s (%dx%d, touch %s): phone screens = %s', (_, width, height, touch, expected) => {
    setScreen({ width, height, touch })
    expect(renderHook(() => usePhoneSimLayout()).result.current).toBe(expected)
  })

  it('follows a rotation and stops listening when it goes away', () => {
    setScreen({ width: 390, height: 844, touch: true })
    const { result, unmount } = renderHook(() => usePhoneSimLayout())
    expect(result.current).toBe(true)
    act(() => {
      current = { width: 844, height: 390, touch: true }
      listeners.forEach((fn) => fn())
    })
    expect(result.current).toBe(true)
    act(() => {
      current = { width: 820, height: 1180, touch: true }
      listeners.forEach((fn) => fn())
    })
    expect(result.current).toBe(false)
    unmount()
    expect(listeners.size).toBe(0)
  })

  it('shows the board when the browser cannot answer', () => {
    vi.stubGlobal('matchMedia', undefined)
    expect(renderHook(() => usePhoneSimLayout()).result.current).toBe(false)
  })
})
