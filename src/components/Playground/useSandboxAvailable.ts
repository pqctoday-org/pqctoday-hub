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
import { resolveSandboxBaseUrl, useSandboxStore } from '@/store/useSandboxStore'

export type SandboxAvailability = 'checking' | 'available' | 'unavailable'

const HEALTH_PATH = '/api/status'
const TIMEOUT_MS = 3000

export function useSandboxAvailable(): SandboxAvailability {
  const localSandboxEnabled = useSandboxStore((s) => s.localSandboxEnabled)
  const baseUrl = resolveSandboxBaseUrl(localSandboxEnabled)
  // Key settled results by baseUrl so state transitions derive cleanly without
  // synchronous setState calls inside useEffect.
  const [probeResult, setProbeResult] = useState<{
    baseUrl: string
    status: 'available' | 'unavailable'
  } | null>(null)

  useEffect(() => {
    if (!baseUrl) return
    let cancelled = false
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    fetch(`${baseUrl}${HEALTH_PATH}`, { mode: 'cors', signal: ctrl.signal })
      .then((res) => {
        // Only the status matters. An unread body keeps the request pending in Chromium, so
        // the page never reaches network idle while a sandbox answers.
        void res.body?.cancel()
        if (!cancelled) {
          setProbeResult({ baseUrl, status: res.ok ? 'available' : 'unavailable' })
        }
      })
      .catch(() => {
        if (!cancelled) setProbeResult({ baseUrl, status: 'unavailable' })
      })
      .finally(() => clearTimeout(timer))
    return () => {
      cancelled = true
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [baseUrl])

  if (!baseUrl) return 'unavailable'
  return probeResult?.baseUrl === baseUrl ? probeResult.status : 'checking'
}
