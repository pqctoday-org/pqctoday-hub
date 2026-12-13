// SPDX-License-Identifier: AGPL-3.0-only
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Copy text to the clipboard, tolerating a denied/unavailable Clipboard API
 * (common in sandboxed iframes, insecure contexts, or without a user
 * gesture). Falls back to the legacy execCommand path, then returns `false`
 * rather than throwing an uncaught NotAllowedError.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to legacy textarea + execCommand fallback.
    }
  }
  if (typeof document === 'undefined' || !document.body) return false
  const previous = document.activeElement
  const textarea = document.createElement('textarea')
  try {
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    return typeof document.execCommand === 'function' ? document.execCommand('copy') : false
  } catch {
    return false
  } finally {
    textarea.remove()
    if (previous instanceof HTMLElement && previous.isConnected) {
      previous.focus({ preventScroll: true })
    }
  }
}

export type CopyStatus = 'idle' | 'copied' | 'error'

export interface UseCopyToClipboardOptions {
  /** Milliseconds before a successful `copied` state resets to `idle` (default 2000). */
  resetMs?: number
}

export interface UseCopyToClipboardResult {
  status: CopyStatus
  copied: boolean
  /** Non-null when clipboard access failed, so the UI can show a selectable manual-copy input. */
  fallbackText: string | null
  /** Human-readable error message when `status === 'error'`. */
  errorMessage: string | null
  copy: (text: string) => Promise<boolean>
  reset: () => void
}

const DEFAULT_ERROR_MESSAGE = 'Clipboard access was blocked — copy the link below manually.'

/**
 * Safe clipboard hook with try/catch, timed success reset (cleaned up on unmount),
 * and a manual-copy fallback state when `navigator.clipboard.writeText` throws
 * (e.g. `NotAllowedError` in restricted contexts).
 */
export function useCopyToClipboard(
  options: UseCopyToClipboardOptions = {}
): UseCopyToClipboardResult {
  const { resetMs = 2000 } = options
  const [status, setStatus] = useState<CopyStatus>('idle')
  const [fallbackText, setFallbackText] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isMountedRef = useRef(true)
  const genRef = useRef(0)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      genRef.current += 1
      clearTimer()
    }
  }, [clearTimer])

  const reset = useCallback(() => {
    genRef.current += 1
    clearTimer()
    setStatus('idle')
    setFallbackText(null)
    setErrorMessage(null)
  }, [clearTimer])

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      const gen = ++genRef.current
      clearTimer()
      const ok = await copyToClipboard(text)
      if (!isMountedRef.current || gen !== genRef.current) {
        return ok
      }
      if (ok) {
        setStatus('copied')
        setFallbackText(null)
        setErrorMessage(null)
        timerRef.current = setTimeout(() => {
          timerRef.current = null
          if (isMountedRef.current && gen === genRef.current) {
            setStatus('idle')
          }
        }, resetMs)
        return true
      }
      setStatus('error')
      setFallbackText(text)
      setErrorMessage(DEFAULT_ERROR_MESSAGE)
      return false
    },
    [clearTimer, resetMs]
  )

  return {
    status,
    copied: status === 'copied',
    fallbackText,
    errorMessage,
    copy,
    reset,
  }
}
