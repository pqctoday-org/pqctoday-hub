// SPDX-License-Identifier: AGPL-3.0-only
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { copyToClipboard, useCopyToClipboard } from './clipboard'

describe('copyToClipboard', () => {
  const originalClipboard = navigator.clipboard
  const originalExecCommand = document.execCommand

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    })
    document.execCommand = originalExecCommand
  })

  it('returns true when navigator.clipboard.writeText succeeds', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    await expect(copyToClipboard('https://pqctoday.com/assess?step=3')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('https://pqctoday.com/assess?step=3')
  })

  it('catches NotAllowedError and falls back to execCommand when available', async () => {
    const writeText = vi
      .fn()
      .mockRejectedValue(new DOMException('Write permission denied.', 'NotAllowedError'))
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    document.execCommand = vi.fn().mockReturnValue(true)

    await expect(copyToClipboard('https://pqctoday.com/assess?step=3')).resolves.toBe(true)
    expect(document.execCommand).toHaveBeenCalledWith('copy')
  })

  it('returns false without throwing when both Clipboard API and execCommand fail', async () => {
    const writeText = vi
      .fn()
      .mockRejectedValue(new DOMException('Write permission denied.', 'NotAllowedError'))
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    document.execCommand = vi.fn().mockReturnValue(false)

    await expect(copyToClipboard('https://pqctoday.com/assess?step=3')).resolves.toBe(false)
  })
})

describe('useCopyToClipboard', () => {
  const originalClipboard = navigator.clipboard
  const originalExecCommand = document.execCommand

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    })
    document.execCommand = originalExecCommand
  })

  it('sets copied=true on success and resets back to idle after resetMs', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    })
    const { result } = renderHook(() => useCopyToClipboard({ resetMs: 1500 }))

    let ok = false
    await act(async () => {
      ok = await result.current.copy('https://pqctoday.com/learn')
    })
    expect(ok).toBe(true)
    expect(result.current.copied).toBe(true)
    expect(result.current.status).toBe('copied')
    expect(result.current.fallbackText).toBeNull()

    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(result.current.copied).toBe(false)
    expect(result.current.status).toBe('idle')
  })

  it('exposes error status and selectable fallbackText when clipboard throws NotAllowedError', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')),
      },
      configurable: true,
    })
    document.execCommand = vi.fn().mockReturnValue(false)

    const { result } = renderHook(() => useCopyToClipboard())
    const targetUrl = 'https://pqctoday.com/assess?step=2'

    let ok = true
    await act(async () => {
      ok = await result.current.copy(targetUrl)
    })
    expect(ok).toBe(false)
    expect(result.current.copied).toBe(false)
    expect(result.current.status).toBe('error')
    expect(result.current.fallbackText).toBe(targetUrl)
    expect(result.current.errorMessage).toMatch(/copy the link below manually/i)

    act(() => {
      result.current.reset()
    })
    expect(result.current.status).toBe('idle')
    expect(result.current.fallbackText).toBeNull()
  })

  it('bails out without setting state or leaking a timer when unmounted while writeText is pending', async () => {
    let resolveWrite!: () => void
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve
        })
    )
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { result, unmount } = renderHook(() => useCopyToClipboard({ resetMs: 2000 }))

    let copyPromise!: Promise<boolean>
    act(() => {
      copyPromise = result.current.copy('https://pqctoday.com/assess?step=1')
    })

    // Unmount before writeText resolves
    unmount()

    await act(async () => {
      resolveWrite()
      await copyPromise
    })

    expect(vi.getTimerCount()).toBe(0)
    expect(consoleErrorSpy).not.toHaveBeenCalled()
    consoleErrorSpy.mockRestore()
  })

  it('ignores a stale copy resolution when superseded by reset()', async () => {
    let resolveWrite!: () => void
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve
        })
    )
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    const { result } = renderHook(() => useCopyToClipboard({ resetMs: 2000 }))

    let copyPromise!: Promise<boolean>
    act(() => {
      copyPromise = result.current.copy('https://pqctoday.com/assess?step=1')
    })

    act(() => {
      result.current.reset()
    })

    await act(async () => {
      resolveWrite()
      await copyPromise
    })

    expect(result.current.status).toBe('idle')
    expect(result.current.copied).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})
