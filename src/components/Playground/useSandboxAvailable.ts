// SPDX-License-Identifier: AGPL-3.0-only
/**
 * useSandboxAvailable — is a live Docker sandbox actually reachable right now?
 *
 * The sandbox labs (SandboxScenarioEmbed) only work when a sandbox backend is
 * started and enabled. On the static live site there is none, so the simulation
 * must surface its scenario steps as LOCKED (and never auto-complete them) rather
 * than show a broken "set VITE_SANDBOX_BASE_URL" panel. This hook gives a single
 * cheap, reachability-based signal for that gate.
 *
 * "Available" = the resolved base URL answers its health check. Env presence alone
 * is not enough (VITE_SANDBOX_BASE_URL defaults to localhost), so we probe; on the
 * live site the probe fails fast (connection refused) → 'unavailable'.
 */
import { useEffect, useState } from 'react'
import {
  isLocalSandboxOptedIn,
  isLocalSandboxUrl,
  useSandboxStore,
} from '@/store/useSandboxStore'

export type SandboxAvailability = 'checking' | 'available' | 'unavailable'

const DEFAULT_BASE_URL = 'http://localhost:4000'
const HEALTH_PATH = '/api/status'
const TIMEOUT_MS = 3000

function resolveBaseUrl(localSandboxEnabled: boolean): string | null {
  const raw = import.meta.env.VITE_SANDBOX_BASE_URL as string | undefined
  let candidate: string | null = null
  if (raw !== undefined) {
    const trimmed = raw.trim().replace(/\/$/, '')
    candidate = trimmed.length > 0 ? trimmed : null
  } else {
    // In production static builds without an explicit sandbox URL, never probe localhost:4000.
    candidate = import.meta.env.PROD ? null : DEFAULT_BASE_URL
  }
  if (!candidate) return null
  // Never probe localhost/loopback automatically on page load unless the user explicitly opted in
  // via localStorage or the local-sandbox toggle (avoids Chrome Private Network Access prompts
  // and net::ERR_ABORTED noise for visitors without a local Docker sandbox).
  if (isLocalSandboxUrl(candidate) && !localSandboxEnabled && !isLocalSandboxOptedIn()) {
    return null
  }
  return candidate
}

export function useSandboxAvailable(): SandboxAvailability {
  const localSandboxEnabled = useSandboxStore((s) => s.localSandboxEnabled)
  const baseUrl = resolveBaseUrl(localSandboxEnabled)
  // Decide the starting state in a lazy initializer (not a synchronous setState in
  // the effect): no reachable/opted-in base URL → 'unavailable' up front; else 'checking'
  // until the health probe answers.
  const [state, setState] = useState<SandboxAvailability>(() =>
    baseUrl ? 'checking' : 'unavailable'
  )

  useEffect(() => {
    if (!baseUrl) {
      setState('unavailable')
      return
    }
    let cancelled = false
    setState('checking')
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    fetch(`${baseUrl}${HEALTH_PATH}`, { mode: 'cors', signal: ctrl.signal })
      .then((res) => {
        // Only the status matters. An unread body keeps the request pending in Chromium, so
        // the page never reaches network idle while a sandbox answers.
        void res.body?.cancel()
        if (!cancelled) setState(res.ok ? 'available' : 'unavailable')
      })
      .catch(() => {
        if (!cancelled) setState('unavailable')
      })
      .finally(() => clearTimeout(timer))
    return () => {
      cancelled = true
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [baseUrl])

  return state
}
