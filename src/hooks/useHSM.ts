// SPDX-License-Identifier: AGPL-3.0-only
/**
 * useHSM — self-contained WASM PKCS#11 lifecycle hook for learning modules.
 *
 * Each component that calls useHSM manages its own:
 *   - WASM module ref (shared singleton under the hood)
 *   - PKCS#11 session (hSession)
 *   - Key registry (handles generated during the session)
 *   - PKCS#11 call log (full trace of every C_* call)
 *
 * Lifecycle:
 *   initialize() → getSoftHSMModule → createLoggingProxy →
 *     C_Initialize → C_GetSlotList → C_InitToken → C_OpenSession → C_Login
 *   finalize() or unmount → C_CloseSession for this hook's owned session
 *
 * All PKCS#11 calls use the logging proxy so every call appears in `log`.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  getSoftHSMCppModule,
  getSoftHSMRustModule,
  createLoggingProxy,
  hsm_getFirstFreeSlot,
  hsm_getFirstInitializedSlot,
  hsm_initToken,
  hsm_openUserSession,
  hsm_getKeyAttributes,
  hsm_getSessionInfo,
} from '../wasm/softhsm'
import type { SoftHSMModule, Pkcs11LogEntry } from '../wasm/softhsm'
import type { HsmFamily, HsmKey, HsmKeyRole } from '../components/Playground/hsm/HsmContext'
import { formatSessionTime } from '@/lib/format'
import { useToolSession } from '../components/Playground/toolFrame/toolSession'

export type { HsmFamily, HsmKey, HsmKeyRole }

export type HsmPhase = 'idle' | 'loading' | 'session_open' | 'error'

/** CKR_CRYPTOKI_ALREADY_INITIALIZED — treat as success in initialize() */
const CKR_CRYPTOKI_ALREADY_INITIALIZED = 0x00000191

const SO_PIN = '12345678'
const USER_PIN = 'user1234'
const TOKEN_LABEL = 'SoftHSM3'

export interface UseHSMResult {
  phase: HsmPhase
  /** true when phase === 'session_open' */
  isReady: boolean
  error: string | null

  /** Ref to the logging-proxied WASM module (pass to hsm_* helpers) */
  moduleRef: React.MutableRefObject<SoftHSMModule | null>
  /** PKCS#11 session handle */
  hSessionRef: React.MutableRefObject<number>
  /** Slot index holding the initialized token */
  slotRef: React.MutableRefObject<number>

  // ── Engine ────────────────────────────────────────────────────────────────
  /** Currently selected engine ('cpp' | 'rust'). Change before calling initialize(). */
  engine: 'cpp' | 'rust'
  setEngine: (e: 'cpp' | 'rust') => void

  // ── PKCS#11 call log ───────────────────────────────────────────────────────
  /** All PKCS#11 calls since initialize() (newest first) */
  log: Pkcs11LogEntry[]
  addLog: (e: Pkcs11LogEntry) => void
  clearLog: () => void
  /** Inject a visual step-separator entry into the log (isStepHeader: true). Call AFTER the step's ops. */
  addStepLog: (label: string) => void

  // ── Key registry ──────────────────────────────────────────────────────────
  keys: HsmKey[]
  /** Internal registry write — the caller must already have full identity. Use `registerKey` instead. */
  addKey: (key: HsmKey) => HsmKey
  /**
   * Register a key right after generation/import. Derives `uniqueId`
   * (CKA_UNIQUE_ID) and `slotId` (`C_GetSessionInfo(hSession).slotID`) on
   * `M`/`hSession`, then writes the row via `addKey`.
   */
  registerKey: (
    M: SoftHSMModule,
    hSession: number,
    partial: Omit<HsmKey, 'uniqueId' | 'slotId'>
  ) => HsmKey
  removeKey: (handle: number) => void
  clearKeys: () => void
  /** Most recently generated key for the given family+role */
  latestKey: (family: HsmFamily, role: HsmKeyRole) => HsmKey | undefined

  // ── Lifecycle ─────────────────────────────────────────────────────────────
  initialize: () => Promise<void>
  finalize: () => void
}

export function useHSM(moduleEngine: 'cpp' | 'rust' = 'rust'): UseHSMResult {
  const moduleRef = useRef<SoftHSMModule | null>(null)
  // initialize() awaits the WASM module; a component can unmount meanwhile.
  // Setting state after that is a no-op in a browser but crashes a test worker
  // whose environment is already torn down ("window is not defined").
  const mountedRef = useRef(true)
  const hSessionRef = useRef<number>(0)
  const slotRef = useRef<number>(0)
  const initializing = useRef<symbol | null>(null)

  const releaseSession = useCallback(() => {
    initializing.current = null
    const module = moduleRef.current
    const session = hSessionRef.current
    moduleRef.current = null
    hSessionRef.current = 0
    slotRef.current = 0
    if (module && session) {
      try {
        module._C_CloseSession(session)
      } catch {
        // The engine may have already closed this session.
      }
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      releaseSession()
    }
  }, [releaseSession])

  // engineRef always holds the latest selection so initialize() never needs
  // to be re-created when the user changes engine between sessions.
  const engineRef = useRef<'cpp' | 'rust'>(moduleEngine)
  const [engine, setEngineState] = useState<'cpp' | 'rust'>(moduleEngine)
  const setEngine = useCallback((e: 'cpp' | 'rust') => {
    engineRef.current = e
    setEngineState(e)
  }, [])

  const [phase, setPhase] = useState<HsmPhase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [log, setLog] = useState<Pkcs11LogEntry[]>([])
  const [keys, setKeys] = useState<HsmKey[]>([])
  const clearLog = useCallback(() => setLog([]), [])

  // Inside a Playground tool frame the frame draws the PKCS#11 panel (T9) and the engine bar (T3),
  // so this session hands it the call log, the keys and its state. Outside a frame this does nothing.
  const toolSession = useToolSession()
  const sessionId = useId()
  useEffect(() => {
    toolSession?.publishHsm(sessionId, { log, keys, phase, engine, error, clearLog })
  }, [toolSession, sessionId, log, keys, phase, engine, error, clearLog])
  useEffect(() => () => toolSession?.removeHsm(sessionId), [toolSession, sessionId])

  const addLog = useCallback((e: Pkcs11LogEntry) => {
    setLog((prev) => {
      const next = [e, ...prev]
      return next.length > 1000 ? next.slice(0, 1000) : next
    })
  }, [])

  const addStepLog = useCallback(
    (label: string) => {
      addLog({
        id: Math.random(),
        timestamp: formatSessionTime(new Date()),
        fn: label,
        args: '',
        rvHex: '',
        rvName: '',
        ms: 0,
        ok: true,
        isStepHeader: true,
      })
    },
    [addLog]
  )

  const addKey = useCallback((key: HsmKey): HsmKey => {
    setKeys((prev) => [key, ...prev])
    return key
  }, [])

  const registerKey = useCallback(
    (M: SoftHSMModule, hSession: number, partial: Omit<HsmKey, 'uniqueId' | 'slotId'>): HsmKey => {
      let uniqueId = ''
      try {
        uniqueId = hsm_getKeyAttributes(M, hSession, partial.handle).ckUniqueId ?? ''
      } catch (err) {
        console.error(
          'useHSM.registerKey: could not read CKA_UNIQUE_ID for handle',
          partial.handle,
          err
        )
      }
      let slotId = -1
      try {
        slotId = hsm_getSessionInfo(M, hSession).slotID
      } catch (err) {
        console.error('useHSM.registerKey: could not read slotID for session', hSession, err)
      }
      return addKey({ ...partial, uniqueId, slotId })
    },
    [addKey]
  )

  const removeKey = useCallback((handle: number) => {
    setKeys((prev) => prev.filter((k) => k.handle !== handle))
  }, [])

  const clearKeys = useCallback(() => setKeys([]), [])

  const latestKey = useCallback(
    (family: HsmFamily, role: HsmKeyRole): HsmKey | undefined =>
      keys.find((k) => k.family === family && k.role === role),
    [keys]
  )

  const initialize = useCallback(async () => {
    if (initializing.current || hSessionRef.current) return
    const attempt = Symbol('HSM initialization')
    initializing.current = attempt
    setPhase('loading')
    setError(null)
    clearLog()
    clearKeys()
    try {
      const rawModule = await (engineRef.current === 'rust'
        ? getSoftHSMRustModule()
        : getSoftHSMCppModule())
      if (initializing.current !== attempt) return
      const proxy = createLoggingProxy(rawModule, (entry) => {
        if (mountedRef.current) addLog(entry)
      })
      moduleRef.current = proxy as unknown as SoftHSMModule

      // C_Initialize — accept ALREADY_INITIALIZED (another module initialized it first)
      const initRv = proxy._C_Initialize(0)
      if (initRv !== 0 && initRv !== CKR_CRYPTOKI_ALREADY_INITIALIZED) {
        throw new Error(`C_Initialize failed: 0x${initRv.toString(16).padStart(8, '0')}`)
      }

      // C_GetSlotList (free slot) → C_InitToken → C_GetSlotList (re-enumerate)
      // If all slots are already initialized (e.g. Playground reuses the same singleton),
      // skip initToken and reuse the existing slot directly.
      let newSlot: number
      let slotCandidate: number
      try {
        slotCandidate = hsm_getFirstFreeSlot(proxy as unknown as SoftHSMModule)
        newSlot = hsm_initToken(
          proxy as unknown as SoftHSMModule,
          slotCandidate,
          SO_PIN,
          TOKEN_LABEL
        )
      } catch (e) {
        if (!(e instanceof Error) || !e.message.includes('no free slot')) throw e
        // All slots already have tokens — reuse the first initialized slot
        newSlot = hsm_getFirstInitializedSlot(proxy as unknown as SoftHSMModule)
      }
      slotRef.current = newSlot

      // C_OpenSession → C_Login(SO) → C_InitPIN → C_Login(USER)
      const hSession = hsm_openUserSession(
        proxy as unknown as SoftHSMModule,
        newSlot,
        SO_PIN,
        USER_PIN
      )
      hSessionRef.current = hSession
      setPhase('session_open')
    } catch (err) {
      if (initializing.current !== attempt) return
      releaseSession()
      const msg = err instanceof Error ? err.message : String(err)
      console.error('[useHSM] initialize failed:', msg)
      setError(msg)
      setPhase('error')
    } finally {
      if (initializing.current === attempt) initializing.current = null
    }
  }, [clearLog, clearKeys, addLog, releaseSession])

  const finalize = useCallback(() => {
    releaseSession()
    setPhase('idle')
    setError(null)
  }, [releaseSession])

  return {
    phase,
    isReady: phase === 'session_open',
    error,
    moduleRef,
    hSessionRef,
    slotRef,
    engine,
    setEngine,
    log,
    addLog,
    clearLog,
    addStepLog,
    keys,
    addKey,
    registerKey,
    removeKey,
    clearKeys,
    latestKey,
    initialize,
    finalize,
  }
}
