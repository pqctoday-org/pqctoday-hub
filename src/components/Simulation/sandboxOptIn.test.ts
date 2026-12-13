// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useSandboxAvailable } from '@/components/Playground/useSandboxAvailable'
import { resolveSandboxSession } from '@/services/sandboxOrchestrator'
import { setLocalSandboxOptIn, useSandboxStore } from '@/store/useSandboxStore'

describe('Simulation local-sandbox opt-in gate (P0-NET-1)', () => {
  beforeEach(() => {
    setLocalSandboxOptIn(false)
    useSandboxStore.setState({
      localSandboxEnabled: false,
      status: 'idle',
      error: null,
      baseUrl: 'http://localhost:4000',
    })
  })

  afterEach(() => {
    setLocalSandboxOptIn(false)
    useSandboxStore.setState({ localSandboxEnabled: false, status: 'idle', error: null })
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('makes 0 fetch calls to localhost:4000 by default when mounted', () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(result.current).toBe('unavailable')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('contacts localhost:4000 only after explicit opt-in toggle', async () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"status":"ok"}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(fetchMock).not.toHaveBeenCalled()

    act(() => {
      useSandboxStore.getState().setLocalSandboxEnabled(true)
    })

    await waitFor(() => expect(result.current).toBe('available'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not call a localhost orchestrator URL without opt-in', async () => {
    vi.stubEnv('VITE_SANDBOX_ORCHESTRATOR_URL', 'http://localhost:4000')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const session = await resolveSandboxSession({
      scenarioId: 'tls-hybrid',
      fallbackBaseUrl: 'http://localhost:4000',
    })
    expect(session.baseUrl).toBe('http://localhost:4000')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
