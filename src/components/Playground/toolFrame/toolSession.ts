// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The session of one Playground tool page (UX grammar v2.1, section 7.1).
 *
 * The tool frame draws the engine bar (T3), the PKCS#11 panel (T9), the operation log (T7) and the
 * record bar (T12). The tool inside owns the engine session, so it hands the frame what the frame
 * needs: `useHSM` publishes its call log and keys, a tool reports each operation it runs, and a
 * tool that already builds a run manifest registers it. Outside a frame (a Learn workshop that
 * embeds the same tool) every call here is a no-op and the tool draws itself as before.
 */
import * as React from 'react'
import type { Pkcs11LogEntry } from '@/wasm/softhsm'
import type { HsmKey } from '@/components/Playground/hsm/HsmContext'
import type { RunManifest } from '@/services/runManifest'

export interface ToolOperation {
  id: string
  label: string
  status: 'ok' | 'fail' | 'running'
  durationMs?: number
  /** Milliseconds since the epoch when it started. */
  at: number
}

export interface HsmSessionSnapshot {
  clearLog?: () => void
  log: Pkcs11LogEntry[]
  keys: HsmKey[]
  phase: 'idle' | 'loading' | 'session_open' | 'error'
  engine: 'cpp' | 'rust'
  error: string | null
}

export interface ToolSessionState {
  hsm: ReadonlyMap<string, HsmSessionSnapshot>
  operations: readonly ToolOperation[]
  /** A tool's own run record, when it builds one (the entropy tools and the TLS simulator). */
  manifest: (() => RunManifest | null | Promise<RunManifest | null>) | null
  /** Set when the tool had a failure that stopped it; the frame names it. */
  error: string | null
  /** Where the engine bar draws (slot T3), so the tool's own HSM hook can place it there. */
  engineBarHost: HTMLElement | null
  /** How many outputs of the tool draw the operation log themselves (T7); the frame then leaves its own out. */
  outputClaims: number
  /** Extra entries of the Download menu a tool registers (a CSV for each table); the frame adds them after the run record. */
  downloads: readonly ToolDownload[]
}

export interface ToolDownload {
  id: string
  /** The format word from `DOWNLOAD_FORMAT_LABELS` ("Download CSV"), or the tool's own label for the table. */
  label: string
  onSelect: () => void
}

type Listener = () => void

/** The mutable side of the session; React reads it through `useSyncExternalStore`. */
export class ToolSessionStore {
  private state: ToolSessionState = {
    hsm: new Map(),
    operations: [],
    manifest: null,
    error: null,
    engineBarHost: null,
    outputClaims: 0,
    downloads: [],
  }
  private listeners = new Set<Listener>()
  private counter = 0
  subscribe = (l: Listener) => {
    this.listeners.add(l)
    return () => {
      this.listeners.delete(l)
    }
  }
  getState = () => this.state
  private set(next: Partial<ToolSessionState>) {
    this.state = { ...this.state, ...next }
    this.listeners.forEach((l) => l())
  }

  publishHsm(id: string, snap: HsmSessionSnapshot) {
    const hsm = new Map(this.state.hsm)
    hsm.set(id, snap)
    this.set({ hsm })
  }
  removeHsm(id: string) {
    if (!this.state.hsm.has(id)) return
    const hsm = new Map(this.state.hsm)
    hsm.delete(id)
    this.set({ hsm })
  }

  /** Start an operation; call the returned function with its outcome. */
  beginOperation(label: string): (ok: boolean) => void {
    const id = `op-${++this.counter}`
    const at = Date.now()
    this.set({ operations: [...this.state.operations, { id, label, status: 'running', at }] })
    return (ok: boolean) => {
      const durationMs = Date.now() - at
      this.set({
        operations: this.state.operations.map((o) =>
          o.id === id ? { ...o, status: ok ? 'ok' : 'fail', durationMs } : o
        ),
      })
    }
  }
  recordOperation(op: Omit<ToolOperation, 'id' | 'at'> & { at?: number }) {
    const id = `op-${++this.counter}`
    this.set({ operations: [...this.state.operations, { ...op, id, at: op.at ?? Date.now() }] })
  }
  setOperations(operations: readonly ToolOperation[]) {
    this.set({ operations })
  }
  clearOperations() {
    this.set({ operations: [] })
  }
  setManifest(provider: ToolSessionState['manifest']) {
    if (this.state.manifest === provider) return
    this.set({ manifest: provider })
  }
  setEngineBarHost(host: HTMLElement | null) {
    if (this.state.engineBarHost === host) return
    this.set({ engineBarHost: host })
  }
  setError(error: string | null) {
    if (this.state.error === error) return
    this.set({ error })
  }
  setDownloads(downloads: readonly ToolDownload[]) {
    this.set({ downloads })
  }
  /** A tool's output draws the operation log itself; returns the call that gives the claim back. */
  claimOutput(): () => void {
    this.set({ outputClaims: this.state.outputClaims + 1 })
    return () => this.set({ outputClaims: Math.max(0, this.state.outputClaims - 1) })
  }
}

const ToolSessionContext = React.createContext<ToolSessionStore | null>(null)

export const ToolSessionProvider = ToolSessionContext.Provider

/** A fresh store for one tool page. */
export function useCreateToolSession(): ToolSessionStore {
  const [store] = React.useState(() => new ToolSessionStore())
  return store
}

/** The session of the enclosing tool frame, or null outside one. */
export function useToolSession(): ToolSessionStore | null {
  return React.useContext(ToolSessionContext)
}

const EMPTY_STATE: ToolSessionState = {
  hsm: new Map(),
  operations: [],
  manifest: null,
  error: null,
  engineBarHost: null,
  outputClaims: 0,
  downloads: [],
}
const NO_SUBSCRIBE = () => () => {}

/** What the session holds now; re-renders when it changes. */
export function useToolSessionState(): ToolSessionState {
  const store = useToolSession()
  return React.useSyncExternalStore(
    store ? store.subscribe : NO_SUBSCRIBE,
    store ? store.getState : () => EMPTY_STATE,
    () => EMPTY_STATE
  )
}

/**
 * Run one operation and record it in the frame's operation log (a no-op wrapper outside a
 * frame). The label is the verb and object, e.g. "Generate key pair".
 */
export function useToolOperation() {
  const store = useToolSession()
  return React.useCallback(
    async <T>(label: string, run: () => Promise<T> | T): Promise<T> => {
      const end = store?.beginOperation(label)
      try {
        const out = await run()
        end?.(true)
        return out
      } catch (e) {
        end?.(false)
        throw e
      }
    },
    [store]
  )
}

/**
 * Sync a tool's local operation list into the enclosing tool frame so T12 Run Record captures it.
 * Pass `claimOwnOutput = true` when the tool already renders its own operation log (avoiding a
 * duplicate log in T7). No-op outside a tool frame.
 */
export function useSyncToolOperations(
  operations: readonly ToolOperation[],
  claimOwnOutput = false
): void {
  const store = useToolSession()
  const ref = React.useRef(operations)
  React.useEffect(() => {
    ref.current = operations
  })
  const sig = operations
    .map((o) => `${o.id}:${o.status}:${o.label}:${o.durationMs ?? ''}`)
    .join('|')
  React.useEffect(() => {
    if (!store) return
    if (sig === '') return
    store.setOperations(ref.current)
  }, [store, sig])
  React.useEffect(() => {
    if (!store || !claimOwnOutput) return
    return store.claimOutput()
  }, [store, claimOwnOutput])
}

/** Whether the page is inside a tool frame (the tool then leaves T3, T7 log, T9 and T12 to it). */
export function useInToolFrame(): boolean {
  return useToolSession() !== null
}

/** Register a tool's own run record builder with the frame; returns true inside a frame. */
export function useRegisterToolManifest(
  provider: (() => RunManifest | null | Promise<RunManifest | null>) | undefined
): boolean {
  const store = useToolSession()
  const ref = React.useRef(provider)
  React.useEffect(() => {
    ref.current = provider
  })
  React.useEffect(() => {
    if (!store || !provider) return
    store.setManifest(() => ref.current?.() ?? null)
    return () => store.setManifest(null)
    // The provider reads the latest closure through the ref; registering once per store is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, Boolean(provider)])
  return store !== null
}

/**
 * Register the tool's own entries of the Download menu (T12), for example one CSV per table. The
 * latest list is kept; it is removed when the tool goes away. Returns whether a frame draws the menu (false outside a frame, where the tool shows its own button).
 */
export function useRegisterToolDownloads(downloads: readonly ToolDownload[]): boolean {
  const store = useToolSession()
  const ref = React.useRef(downloads)
  React.useEffect(() => {
    ref.current = downloads
  })
  const key = downloads.map((d) => `${d.id}:${d.label}`).join('|')
  React.useEffect(() => {
    if (!store) return
    store.setDownloads(
      key === ''
        ? []
        : ref.current.map((d, i) => ({ ...d, onSelect: () => ref.current[i]?.onSelect() }))
    )
    return () => store.setDownloads([])
  }, [store, key])
  return store !== null
}
