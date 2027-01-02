// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useSyncDeepLink } from './useModuleDeepLink'

describe('useSyncDeepLink', () => {
  beforeEach(() => window.history.replaceState(null, '', '/learn/pqc-business-case'))
  afterEach(() => vi.restoreAllMocks())

  it('leaves an address that already matches alone, and still records a tab change', () => {
    const replace = vi.spyOn(window.history, 'replaceState')
    const push = vi.spyOn(window.history, 'pushState')
    const { rerender } = renderHook(({ tab }) => useSyncDeepLink(tab, 0), {
      initialProps: { tab: 'visual' },
    })
    expect(replace).not.toHaveBeenCalled()
    expect(push).not.toHaveBeenCalled()

    rerender({ tab: 'learn' })
    expect(push).toHaveBeenCalledTimes(1)
    expect(window.location.search).toBe('?tab=learn')
  })
})
