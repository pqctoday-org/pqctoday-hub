// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useSandboxAvailable } from './useSandboxAvailable'
import {
  LOCAL_SANDBOX_OPT_IN_KEY,
  setLocalSandboxOptIn,
  useSandboxStore,
} from '@/store/useSandboxStore'

describe('useSandboxAvailable', () => {
  beforeEach(() => {
    setLocalSandboxOptIn(false)
    useSandboxStore.setState({ localSandboxEnabled: false, status: 'idle', error: null })
  })

  afterEach(() => {
    setLocalSandboxOptIn(false)
    useSandboxStore.setState({ localSandboxEnabled: false, status: 'idle', error: null })
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('makes 0 fetch calls by default for localhost:4000 until the user explicitly opts in', () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(result.current).toBe('unavailable')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(window.localStorage.getItem(LOCAL_SANDBOX_OPT_IN_KEY)).toBeNull()
  })

  it('becomes available and cancels the unread response body once opted in and the health check answers', async () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    setLocalSandboxOptIn(true)
    useSandboxStore.setState({ localSandboxEnabled: true })
    const res = new Response('{"status":"ok"}', { status: 200 })
    const cancel = vi.spyOn(res.body!, 'cancel')
    const fetchMock = vi.fn().mockResolvedValue(res)
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(result.current).toBe('checking')
    await waitFor(() => expect(result.current).toBe('available'))

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4000/api/status',
      expect.objectContaining({ mode: 'cors' })
    )
    expect(cancel).toHaveBeenCalledTimes(1)
  })

  it('probes once the user toggles localSandboxEnabled on', async () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"status":"ok"}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(result.current).toBe('unavailable')
    expect(fetchMock).not.toHaveBeenCalled()

    act(() => {
      useSandboxStore.getState().setLocalSandboxEnabled(true)
    })

    await waitFor(() => expect(result.current).toBe('available'))
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('still cancels the body when the hook unmounted before the answer arrived', async () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    setLocalSandboxOptIn(true)
    useSandboxStore.setState({ localSandboxEnabled: true })
    const res = new Response('{"status":"ok"}', { status: 200 })
    const cancel = vi.spyOn(res.body!, 'cancel')
    let answer!: (r: Response) => void
    vi.stubGlobal(
      'fetch',
      vi.fn().mockReturnValue(new Promise<Response>((resolve) => (answer = resolve)))
    )

    const { unmount } = renderHook(() => useSandboxAvailable())
    unmount()
    answer(res)

    await waitFor(() => expect(cancel).toHaveBeenCalledTimes(1))
  })

  it('is unavailable when the health check fails', async () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', 'http://localhost:4000')
    setLocalSandboxOptIn(true)
    useSandboxStore.setState({ localSandboxEnabled: true })
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

    const { result } = renderHook(() => useSandboxAvailable())
    await waitFor(() => expect(result.current).toBe('unavailable'))
  })

  it('is unavailable without any request when no base URL is configured', () => {
    vi.stubEnv('VITE_SANDBOX_BASE_URL', '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(result.current).toBe('unavailable')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('resolves localhost:4000 in PROD when the user explicitly opts in via setLocalSandboxEnabled(true)', async () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('VITE_SANDBOX_BASE_URL', '')
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"status":"ok"}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useSandboxAvailable())
    expect(result.current).toBe('unavailable')
    expect(fetchMock).not.toHaveBeenCalled()

    act(() => {
      useSandboxStore.getState().setLocalSandboxEnabled(true)
    })

    await waitFor(() => expect(result.current).toBe('available'))
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:4000/api/status',
      expect.objectContaining({ mode: 'cors' })
    )
    expect(useSandboxStore.getState().baseUrl).toBe('http://localhost:4000')
  })
})
