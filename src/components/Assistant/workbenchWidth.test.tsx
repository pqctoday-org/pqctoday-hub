// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAssistantWidthStore } from '@/store/useAssistantWidthStore'
import { useAssistantDrawerWidth, useAssistantWidth } from './useAssistantLayout'
import { isWorkbenchRoute } from './workbenchRoutes'

vi.mock('@/embed/EmbedProvider', () => ({ useIsEmbedded: () => false }))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

function setWindow(width: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
}
const at =
  (path: string) =>
  ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  )

beforeEach(() => {
  localStorage.clear()
  useAssistantWidthStore.getState().reset()
})
afterEach(() => setWindow(1024))

describe('the Workbench routes (owner decision D1)', () => {
  it.each([
    '/playground/hsm',
    '/playground/cacp',
    '/playground/cacp-kmip',
    '/playground/interactive',
    '/playground/tpm-playground',
    '/playground/openssl-studio',
    '/openssl',
    '/simulation',
    '/simulation/',
    '/simulation/step',
  ])('%s is a Workbench route', (path) => expect(isWorkbenchRoute(path)).toBe(true))

  it.each([
    '/',
    '/library',
    '/playground',
    '/playground/slh-dsa',
    '/learn/tls-basics',
    '/openssl-docs',
  ])('%s is not', (path) => expect(isWorkbenchRoute(path)).toBe(false))
})

describe('the drawer width across laptop and wide viewports', () => {
  it.each([
    [1280, 380],
    [1360, 380],
    [1439, 380],
    [1440, 440],
    [1600, 440],
  ])('is 380 px below 1,440 px and 440 px from there: %i px gives %i', (viewport, expected) => {
    setWindow(viewport)
    const { result } = renderHook(() => useAssistantDrawerWidth(), {
      wrapper: at('/playground/hsm'),
    })
    expect(result.current).toBe(expected)
  })

  it('uses the same 380 px laptop default on reading and directory routes', () => {
    setWindow(1280)
    const { result } = renderHook(() => useAssistantDrawerWidth(), { wrapper: at('/library') })
    expect(result.current).toBe(380)
  })

  it("follows the learner's choice on a Workbench route too", () => {
    setWindow(1280)
    const { result } = renderHook(() => useAssistantDrawerWidth(), {
      wrapper: at('/playground/hsm'),
    })
    act(() => useAssistantWidthStore.getState().setWidth(480))
    expect(result.current).toBe(480)
  })

  it('moves one step from the width shown, and back to the automatic one on reset', () => {
    setWindow(1280)
    const { result } = renderHook(() => useAssistantWidth(), { wrapper: at('/playground/hsm') })
    expect(result.current.width).toBe(380)
    act(() => result.current.wider())
    expect(result.current.width).toBe(440)
    act(() => result.current.reset())
    expect(result.current.width).toBe(380)
  })
})
