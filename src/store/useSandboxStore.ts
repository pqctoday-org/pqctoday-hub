// SPDX-License-Identifier: AGPL-3.0-only
import { create } from 'zustand'

export type SandboxStatus = 'idle' | 'checking' | 'online' | 'offline'

export const LOCAL_SANDBOX_OPT_IN_KEY = 'pqc-local-sandbox-opt-in'

const LOCAL_SANDBOX_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0'])

/** True when `url` targets a loopback/local host that would trigger Private Network Access prompts. */
export function isLocalSandboxUrl(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  try {
    const { hostname } = new URL(trimmed)
    const lower = hostname.toLowerCase()
    return LOCAL_SANDBOX_HOSTS.has(lower) || lower.endsWith('.localhost')
  } catch {
    return /(^|\/\/)(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(trimmed)
  }
}

/** Explicit opt-in flag stored in localStorage for contacting a local Docker sandbox. */
export function isLocalSandboxOptedIn(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false
    const raw = window.localStorage.getItem(LOCAL_SANDBOX_OPT_IN_KEY)
    return raw === '1' || raw === 'true'
  } catch {
    return false
  }
}

export function setLocalSandboxOptIn(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    if (enabled) window.localStorage.setItem(LOCAL_SANDBOX_OPT_IN_KEY, '1')
    else window.localStorage.removeItem(LOCAL_SANDBOX_OPT_IN_KEY)
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}

interface SandboxState {
  status: SandboxStatus
  lastChecked: number | null
  error: string | null
  baseUrl: string
  /** Explicit user opt-in before any automatic background poll may contact localhost. */
  localSandboxEnabled: boolean
  setLocalSandboxEnabled: (enabled: boolean) => void
  probe: (opts?: { background?: boolean }) => Promise<SandboxStatus>
  /** User-disable the runtime (turn the sandbox toggle off) without a network call. */
  disable: () => void
}

const HEALTH_PATH = '/api/status'
const PROBE_TIMEOUT_MS = 3000
const DEFAULT_BASE_URL = 'http://localhost:4000'

function readBaseUrl(): string {
  const raw = import.meta.env.VITE_SANDBOX_BASE_URL as string | undefined
  const trimmed = (raw ?? '').trim()
  if (trimmed.length > 0) return trimmed.replace(/\/$/, '')
  return import.meta.env.PROD ? '' : DEFAULT_BASE_URL
}

export const useSandboxStore = create<SandboxState>((set, get) => ({
  status: 'idle',
  lastChecked: null,
  error: null,
  baseUrl: readBaseUrl(),
  localSandboxEnabled: isLocalSandboxOptedIn(),
  setLocalSandboxEnabled: (enabled: boolean) => {
    setLocalSandboxOptIn(enabled)
    set((prev) => ({
      localSandboxEnabled: enabled,
      ...(enabled ? {} : { status: 'idle', error: null }),
      baseUrl: prev.baseUrl || DEFAULT_BASE_URL,
    }))
  },
  probe: async (opts) => {
    const baseUrl = get().baseUrl
    if (!baseUrl) {
      set({ status: 'offline', error: 'sandbox not configured', lastChecked: Date.now() })
      return 'offline'
    }
    if (
      opts?.background &&
      isLocalSandboxUrl(baseUrl) &&
      !get().localSandboxEnabled &&
      !isLocalSandboxOptedIn()
    ) {
      return 'offline'
    }
    set({ status: 'checking', error: null })
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), PROBE_TIMEOUT_MS)
    try {
      const res = await fetch(`${baseUrl}${HEALTH_PATH}`, { mode: 'cors', signal: ctrl.signal })
      // Only the status matters. An unread body keeps the request pending in Chromium, so
      // the page never reaches network idle while a sandbox answers.
      void res.body?.cancel()
      // A resolved fetch is not enough — the backend returns 503 when the
      // pqc-network upstream is down. Treat any non-2xx as offline so the
      // catalog doesn't surface sandbox tools that can't actually run.
      if (!res.ok) {
        set({ status: 'offline', error: `status ${res.status}`, lastChecked: Date.now() })
        return 'offline'
      }
      set({ status: 'online', error: null, lastChecked: Date.now() })
      return 'online'
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'unreachable'
      set({ status: 'offline', error: msg, lastChecked: Date.now() })
      return 'offline'
    } finally {
      clearTimeout(timer)
    }
  },
  disable: () => set({ status: 'idle', error: null }),
}))

export function isSandboxAvailable(status: SandboxStatus): boolean {
  return status === 'online'
}

/**
 * Filter out Docker-sandbox scenarios when the runtime isn't reachable.
 * "Runs in a sandbox" is now a cross-cutting facet (`WorkshopTool.sandbox`),
 * not a category — so this keys off the flag. The Crypto Lab Workbench itself
 * prefers to render locked scenarios dimmed rather than strip them; this helper
 * remains for callers that want a hard filter.
 */
export function filterToolsBySandboxAvailability<T extends { sandbox?: boolean }>(
  tools: readonly T[],
  status: SandboxStatus
): T[] {
  return isSandboxAvailable(status) ? [...tools] : tools.filter((t) => !t.sandbox)
}
