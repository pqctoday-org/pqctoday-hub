// SPDX-License-Identifier: AGPL-3.0-only
import { useVpnPacketStore } from '@/store/useVpnPacketStore'

export interface StrongSwanLog {
  level: 'info' | 'error'
  text: string
  role?: 'initiator' | 'responder'
}

export type StrongSwanState = 'UNINITIALIZED' | 'LOADING' | 'READY' | 'RUNNING' | 'ERROR'

/**
 * Longest the engine may sit in LOADING (download + compile of strongswan.wasm
 * in two workers, then key generation) before it gives up and reports ERROR.
 * The first-load compile is budgeted at ~2 minutes, so this leaves headroom.
 */
export const STRONGSWAN_LOAD_TIMEOUT_MS = 150_000

/**
 * RFC 8784 post-quantum pre-shared key for one run. A peer whose secret is empty
 * has no PPK at all (it does not send N(USE_PPK)), which is how a "PPK required
 * but missing" run is set up.
 */
export interface VpnPpkOptions {
  id: string
  initiatorSecret: string
  responderSecret: string
  /** Both peers refuse an IKE_SA that does not use the PPK. */
  required: boolean
}

/** Timed rekey, started by the initiator that many seconds after the IKE_SA is up. */
export interface VpnRekeyOptions {
  ikeSecs: number
  childSecs: number
}

export interface Pkcs11RpcCallback {
  (sab: SharedArrayBuffer, role: 'initiator' | 'responder'): void
}

export interface Pkcs11TraceEvent {
  role: 'initiator' | 'responder'
  op: string
  sess: number
  mech: number
  inA: number
  inB: number
  rv: number
  outA: number
  outB: number
}

// 192.168.0.2 in NETWORK-byte-order LE u32 form: bytes [LSB..MSB] = 0xC0,
// 0xA8, 0x00, 0x02. Matches what the C-side passes via wasm_net_send (memcpy
// from sin_addr.s_addr, which is network order per POSIX). The destIp comparison
// + destIpStr formatting below both use this convention.
const RESPONDER_IP_U32 = 0x0200a8c0 // 192.168.0.2 (network-LE)

interface NetPacket {
  pkt: Uint8Array
  srcIp: number
  srcPort: number
  destIp: number
  destPort: number
}

export class StrongSwanEngine {
  private initWorker: Worker | null = null // 192.168.0.1
  private respWorker: Worker | null = null // 192.168.0.2

  private initPkcs11Sab: SharedArrayBuffer | null = null
  private respPkcs11Sab: SharedArrayBuffer | null = null

  private initNetSab: SharedArrayBuffer | null = null
  private respNetSab: SharedArrayBuffer | null = null

  public packetCount = 0

  /**
   * Each worker's network SAB holds ONE packet. The worker clears its "ready" flag once it has copied
   * the packet out; a packet written before that would overwrite the unread one (or its bytes mid-copy).
   * IKE fragments and their retransmits go out back to back, so on a slow machine fragments were lost
   * and the handshake stalled. Packets wait here, in order, until the destination's slot is free.
   */
  private netQueue: Record<'initiator' | 'responder', NetPacket[]> = {
    initiator: [],
    responder: [],
  }
  private netWaiting: Record<'initiator' | 'responder', boolean> = {
    initiator: false,
    responder: false,
  }

  private rpcHandler: Pkcs11RpcCallback | null = null
  private logListeners = new Set<(log: StrongSwanLog) => void>()
  private stateListeners = new Set<(state: StrongSwanState) => void>()
  private pkcs11TraceListeners = new Set<(ev: Pkcs11TraceEvent) => void>()
  private panelPkcs11ReqId = 0
  private panelPkcs11Pending = new Map<
    number,
    {
      resolve: (r: { rv: number; data: Record<string, unknown> }) => void
      reject: (e: Error) => void
    }
  >()
  private state: StrongSwanState = 'UNINITIALIZED'
  private _readyCount = 0
  private _keysReadyCount = 0
  private _epoch = 0 // Guards against late messages from terminated workers
  private _phase: 'full' | 'spawn-only' = 'full'
  private _authMode: 'psk' | 'dual' = 'psk'
  private _fragmentation = true
  private _childSa = false
  private _keysReadyResolve: (() => void) | null = null
  private _keysReadyReject: ((err: Error) => void) | null = null
  private _loadTimer: ReturnType<typeof setTimeout> | null = null
  private _lastError: string | null = null
  private _keySpec: { algType: number; slot0Size: number; slot1Size: number } = {
    algType: 1,
    slot0Size: 3072,
    slot1Size: 3072,
  }

  constructor() {}

  public setRpcHandler(handler: Pkcs11RpcCallback) {
    this.rpcHandler = handler
  }

  public addLogListener(fn: (log: StrongSwanLog) => void) {
    this.logListeners.add(fn)
  }

  public removeLogListener(fn: (log: StrongSwanLog) => void) {
    this.logListeners.delete(fn)
  }

  public addStateListener(fn: (state: StrongSwanState) => void) {
    this.stateListeners.add(fn)
    // Immediately emit current state to new listener
    fn(this.state)
  }

  public removeStateListener(fn: (state: StrongSwanState) => void) {
    this.stateListeners.delete(fn)
  }

  public addPkcs11TraceListener(fn: (ev: Pkcs11TraceEvent) => void) {
    this.pkcs11TraceListeners.add(fn)
  }

  public removePkcs11TraceListener(fn: (ev: Pkcs11TraceEvent) => void) {
    this.pkcs11TraceListeners.delete(fn)
  }

  /**
   * Drive a PKCS#11 op against the specified worker's softhsmv3 instance.
   * Used by VPN cert provisioning so ML-DSA keys + cert signing happen in
   * the worker's IN-PROCESS softhsm — where charon's strongswan-pkcs11 plugin
   * actually looks at IKE_AUTH time (the panel softhsm is unreachable to charon
   * because pkcs11_wasm_rpc_function_list is currently a stub).
   */
  public pkcs11(
    role: 'initiator' | 'responder',
    op: string,
    args: Record<string, unknown> = {},
    timeoutMs = 30_000
  ): Promise<{ rv: number; data: Record<string, unknown> }> {
    const worker = role === 'initiator' ? this.initWorker : this.respWorker
    if (!worker) {
      return Promise.reject(new Error(`pkcs11(${op}): ${role} worker not initialized`))
    }
    const reqId = ++this.panelPkcs11ReqId
    return new Promise((resolve, reject) => {
      this.panelPkcs11Pending.set(reqId, { resolve, reject })
      worker.postMessage({ type: 'PANEL_PKCS11', payload: { reqId, op, args } })
      // Safety timeout — softhsm ops in WASM should complete in < 1s; ML-DSA
      // keygen may take a few seconds and RSA keygen longer. Fail loudly if no
      // reply within the allowed time (30 s unless the caller asks for more).
      setTimeout(() => {
        if (this.panelPkcs11Pending.has(reqId)) {
          this.panelPkcs11Pending.delete(reqId)
          reject(new Error(`pkcs11(${op}) timeout after ${Math.round(timeoutMs / 1000)}s`))
        }
      }, timeoutMs)
    })
  }

  /** Last failure message (set when the engine enters ERROR). */
  public get lastError(): string | null {
    return this._lastError
  }

  public getState(): StrongSwanState {
    return this.state
  }

  private _clearLoadTimer() {
    if (this._loadTimer != null) {
      clearTimeout(this._loadTimer)
      this._loadTimer = null
    }
  }

  /** What the engine is still waiting on, for the LOADING time-limit diagnostic. */
  private _loadingStage(): string {
    if (this._readyCount < 2) {
      return `downloading and compiling /wasm/strongswan.wasm (${this._readyCount} of 2 workers ready)`
    }
    return `generating the IKE keys in the workers (${this._keysReadyCount} of 2 done)`
  }

  /**
   * Move to ERROR with a visible message: logs it, and rejects a pending
   * spawn-only init() promise so the caller's await does not hang forever.
   */
  private _fail(message: string) {
    this._clearLoadTimer()
    this._lastError = message
    this.setState('ERROR')
    this.dispatchLog({ level: 'error', text: message })
    const reject = this._keysReadyReject
    this._keysReadyResolve = null
    this._keysReadyReject = null
    if (reject) reject(new Error(message))
  }

  private setState(s: StrongSwanState) {
    if (s !== 'LOADING') this._clearLoadTimer()
    if (s !== 'ERROR') this._lastError = null
    this.state = s
    this.stateListeners.forEach((fn) => fn(s))
  }

  public dispatchLog(log: StrongSwanLog) {
    this.logListeners.forEach((fn) => fn(log))
  }

  private _spawnWorker(
    configs: Record<string, string>,
    pkcs11Sab: SharedArrayBuffer,
    netSab: SharedArrayBuffer,
    role: 'initiator' | 'responder',
    psk: string,
    rpcMode: boolean,
    proposalMode: number,
    authMode: 'psk' | 'dual',
    localKeyId?: string,
    remoteKeyId?: string,
    /** TEST/VERIFICATION HOOK ONLY (2026-08-31) — overrides the fixed
     * classical/pqc/hybrid proposal strings via wasm_backend.c's
     * WASM_IKE_PROPOSAL env read, letting a caller request an explicit IKE
     * proposal (e.g. "aes256-sha256-mlkem512!") to exercise ML-KEM-512/1024,
     * which the UI has no selector for yet. Not wired to any UI control. */
    kemOverride?: string,
    /** This peer's PPK (secret empty = none) and, for the initiator only, the rekey timers. */
    extra?: {
      ppk?: { id: string; secret: string; required: boolean }
      rekey?: VpnRekeyOptions
      /** Composite ML-DSA: file the daemon loads its own private key from (WASM_LOCAL_PRIVKEY_FILE). */
      privKeyFile?: string
    }
  ): Worker {
    const worker = new Worker(`/wasm/strongswan_worker.js?v=${Date.now()}`)
    const spawnEpoch = this._epoch // Capture epoch at spawn time

    worker.onmessage = (e) => {
      // Drop messages from workers belonging to a previous session
      if (spawnEpoch !== this._epoch) return
      const { type, payload } = e.data
      switch (type) {
        case 'LOG':
          this.dispatchLog({ ...(payload as StrongSwanLog), role })
          break
        case 'PKCS11_RPC':
          if (this.rpcHandler) {
            this.rpcHandler(pkcs11Sab, role)
          } else {
            this.dispatchLog({
              level: 'error',
              text: '[RPC] Received PKCS11_RPC but no handler is configured!',
            })
          }
          break
        case 'PKCS11_LOG': {
          // Option-B trace tap: charon.wasm executes the call locally
          // (statically-linked softhsmv3); the C-side shim posts these
          // observation events. Format human-readable per op.
          const p = payload as {
            op: string
            sess: number
            mech: number
            inA: number
            inB: number
            rv: number
            outA: number
            outB: number
          }
          const tag = role === 'initiator' ? 'INIT' : 'RESP'
          const rvHex = `0x${p.rv.toString(16).toUpperCase().padStart(2, '0')}`
          const rvName = p.rv === 0 ? 'CKR_OK' : rvHex
          const sessStr = p.sess ? `sess=${p.sess}` : ''
          const mechMap: Record<number, string> = {
            0x00000000: 'CKM_RSA_PKCS_KEY_PAIR_GEN',
            0x00000001: 'CKM_RSA_PKCS',
            0x00000006: 'CKM_SHA1_RSA_PKCS',
            0x00000040: 'CKM_SHA256_RSA_PKCS',
            0x00000041: 'CKM_SHA384_RSA_PKCS',
            0x00000042: 'CKM_SHA512_RSA_PKCS',
            0x00000220: 'CKM_SHA_1',
            0x00000250: 'CKM_SHA256',
            0x00000260: 'CKM_SHA384',
            0x00000270: 'CKM_SHA512',
            0x000002f0: 'CKM_HMAC_SHA1',
            0x000002f1: 'CKM_HMAC_SHA224',
            0x000002f2: 'CKM_HMAC_SHA256',
            0x000002f3: 'CKM_HMAC_SHA384',
            0x000002f4: 'CKM_HMAC_SHA512',
            0x00000300: 'CKM_GENERIC_SECRET_KEY_GEN',
            0x00001080: 'CKM_AES_KEY_GEN',
            0x00001082: 'CKM_AES_CBC',
            0x00001087: 'CKM_AES_CTR',
            0x00001088: 'CKM_AES_GCM',
            // softhsmv3 vendor codes (verified against
            // pqctoday-hsm/strongswan-pkcs11/pkcs11.h):
            0x0000000f: 'CKM_ML_KEM_KEY_PAIR_GEN',
            0x00000017: 'CKM_ML_KEM',
            0x0000001c: 'CKM_ML_DSA_KEY_PAIR_GEN',
            0x0000001d: 'CKM_ML_DSA',
          }
          const mechStr = p.mech
            ? `mech=${mechMap[p.mech] || `0x${p.mech.toString(16).toUpperCase()}`}`
            : ''
          let detail = ''
          switch (p.op) {
            case 'C_GenerateKeyPair':
              detail = `${sessStr} ${mechStr} pubAttrs=${p.inA} priAttrs=${p.inB} → ${rvName}, hPub=${p.outA} hPri=${p.outB}`
              break
            case 'C_GenerateKey':
              detail = `${sessStr} ${mechStr} attrs=${p.inA} → ${rvName}, hKey=${p.outA}`
              break
            case 'C_SignInit':
            case 'C_VerifyInit':
            case 'C_EncryptInit':
            case 'C_DecryptInit':
              detail = `${sessStr} ${mechStr} hKey=${p.inA} → ${rvName}`
              break
            case 'C_Sign':
              detail = `${sessStr} dataLen=${p.inA} → ${rvName}, sigLen=${p.outA}`
              break
            case 'C_Verify':
              detail = `${sessStr} dataLen=${p.inA} sigLen=${p.inB} → ${rvName}`
              break
            case 'C_DigestInit':
              detail = `${sessStr} ${mechStr} → ${rvName}`
              break
            case 'C_Digest':
              detail = `${sessStr} dataLen=${p.inA} → ${rvName}, digestLen=${p.outA}`
              break
            case 'C_DeriveKey':
              detail = `${sessStr} ${mechStr} hBaseKey=${p.inA} attrs=${p.inB} → ${rvName}, hKey=${p.outA}`
              break
            case 'C_Encrypt':
              detail = `${sessStr} dataLen=${p.inA} → ${rvName}, encLen=${p.outA}`
              break
            case 'C_Decrypt':
              detail = `${sessStr} encLen=${p.inA} → ${rvName}, dataLen=${p.outA}`
              break
            case 'C_GenerateRandom':
              detail = `${sessStr} len=${p.inA} → ${rvName}`
              break
            case 'C_EncapsulateKey':
            case 'C_EncapsulateKey(size)':
              detail = `${sessStr} ${mechStr} hPub=${p.inA} → ${rvName}, ct_len=${p.outA}${p.outB ? ` hSecret=${p.outB}` : ''}`
              break
            case 'C_DecapsulateKey':
              detail = `${sessStr} ${mechStr} hPri=${p.inA} ct_len=${p.inB} → ${rvName}, hSecret=${p.outA}`
              break
            default:
              detail = `${sessStr} ${mechStr} a=${p.inA} b=${p.inB} → ${rvName}, oa=${p.outA} ob=${p.outB}`
          }
          this.dispatchLog({
            level: p.rv === 0 ? 'info' : 'error',
            text: `[PKCS#11 ${tag}] ${p.op}  ${detail}`,
          })
          this.pkcs11TraceListeners.forEach((fn) =>
            fn({
              role,
              op: p.op,
              sess: p.sess >>> 0,
              mech: p.mech >>> 0,
              inA: p.inA,
              inB: p.inB,
              rv: p.rv,
              outA: p.outA,
              outB: p.outB,
            })
          )
          break
        }
        case 'READY':
          this._readyCount++
          if (this._readyCount === 2) {
            // Both workers loaded WASM. Generate keys, then start daemons.
            const keySpec = this._keySpec
            const algName = keySpec.algType === 1 ? 'RSA' : 'ML-DSA'
            this.dispatchLog({
              level: 'info',
              text: `[BRIDGE] Both workers ready. Generating keys (${algName}-${keySpec.slot0Size}/${keySpec.slot1Size})...`,
            })
            this.initWorker?.postMessage({ type: 'GEN_KEYS', payload: keySpec })
            this.respWorker?.postMessage({ type: 'GEN_KEYS', payload: keySpec })
          }
          break
        case 'KEYS_READY':
          this._keysReadyCount = (this._keysReadyCount || 0) + 1
          this.dispatchLog({
            level: 'info',
            text: `[BRIDGE] ${role} keys ready (${this._keysReadyCount}/2)`,
          })
          if (this._keysReadyCount === 2) {
            if (this._phase === 'full') {
              this.dispatchLog({ level: 'info', text: '[BRIDGE] Starting charon daemons...' })
              this.initWorker?.postMessage({ type: 'START' })
              this.respWorker?.postMessage({ type: 'START' })
              this.setState('RUNNING')
            } else {
              this.dispatchLog({
                level: 'info',
                text: '[BRIDGE] Workers ready (spawn-only). Awaiting panel provisioning before START.',
              })
              this.setState('READY')
              if (this._keysReadyResolve) {
                this._keysReadyResolve()
                this._keysReadyResolve = null
                this._keysReadyReject = null
              }
            }
          }
          break
        case 'ERROR':
          this._fail(typeof payload === 'string' ? payload : `${role} worker error: ${payload}`)
          break
        case 'PANEL_PKCS11_RESULT': {
          const { reqId, rv, data } = e.data.payload as {
            reqId: number
            rv: number
            data: Record<string, unknown>
          }
          const pending = this.panelPkcs11Pending.get(reqId)
          if (pending) {
            this.panelPkcs11Pending.delete(reqId)
            pending.resolve({ rv, data: data || {} })
          }
          break
        }
        case 'PACKET_OUT': {
          const { srcIp, srcPort, destIp, data } = payload
          const destIsResponder = destIp >>> 0 === RESPONDER_IP_U32
          const targetSab = destIsResponder ? this.respNetSab : this.initNetSab
          const target = destIsResponder ? 'responder' : 'initiator'
          // destIp is network-byte-order LE u32: byte 0 (LSB) is the first
          // octet (e.g. 192 in 192.168.0.2). Format LSB→MSB.
          const destIpStr = `${destIp & 0xff}.${(destIp >>> 8) & 0xff}.${(destIp >>> 16) & 0xff}.${(destIp >>> 24) & 0xff}`
          if (!targetSab) {
            this.dispatchLog({
              level: 'error',
              text: `[ROUTE] PACKET_OUT → ${destIpStr} but ${target} SAB is null — dropping`,
            })
            break
          }

          const pkt = new Uint8Array(data)

          // 24 B header (6 × i32) precedes the payload in the SAB. Anything
          // larger would silently truncate — drop loudly instead.
          if (pkt.length + 24 > targetSab.byteLength) {
            this.dispatchLog({
              level: 'error',
              text: `[ROUTE] packet ${pkt.length} B exceeds SAB capacity (${targetSab.byteLength - 24} B) — dropping`,
            })
            break
          }

          this.netQueue[target].push({
            pkt,
            srcIp,
            srcPort,
            destIp,
            destPort: payload.destPort || 500,
          })
          this.pumpNet(target, this._epoch)
          this.packetCount++
          this.dispatchLog({
            level: 'info',
            text: `[ROUTE] pkt #${this.packetCount} → ${target} (${destIpStr}) len=${pkt.length}`,
          })
          // Feed the live packet capture (Wire visualization / Packet Inspector).
          // srcIp is LE u32 like destIp: byte 0 (LSB) is the first octet.
          useVpnPacketStore.getState().addPacket({
            srcIp: `${srcIp & 0xff}.${(srcIp >>> 8) & 0xff}.${(srcIp >>> 16) & 0xff}.${(srcIp >>> 24) & 0xff}`,
            destIp: destIpStr,
            srcPort,
            destPort: payload.destPort || 500,
            bytes: pkt.slice(),
          })
          break
        }
      }
    }

    // A script that fails to load or throws at top level, or a message that
    // cannot be deserialized, never reaches onmessage — surface it as ERROR
    // instead of leaving the panel stuck in LOADING.
    worker.onerror = (ev: ErrorEvent) => {
      if (spawnEpoch !== this._epoch) return
      ev.preventDefault()
      const where = ev.filename ? ` (${ev.filename}:${ev.lineno})` : ''
      this._fail(
        `[BRIDGE] ${role} worker failed: ${ev.message || 'script error while loading strongswan_worker.js'}${where}`
      )
    }
    worker.onmessageerror = () => {
      if (spawnEpoch !== this._epoch) return
      this._fail(`[BRIDGE] ${role} worker sent a message that could not be deserialized`)
    }

    worker.postMessage({
      type: 'INIT',
      payload: {
        configs,
        sab: pkcs11Sab,
        netSab,
        role,
        psk,
        rpcMode,
        proposalMode,
        auth: authMode,
        localKeyId,
        remoteKeyId,
        fragmentation: this._fragmentation,
        childSa: this._childSa,
        kemOverride,
        ppk: extra?.ppk,
        rekey: extra?.rekey,
        privKeyFile: extra?.privKeyFile,
      },
    })
    return worker
  }

  public setKeySpec(algType: number, slot0Size: number, slot1Size: number) {
    this._keySpec = { algType, slot0Size, slot1Size }
  }

  public init(
    initConfigs: Record<string, string>,
    respConfigs: Record<string, string>,
    pskOpts?: { initPsk: string; respPsk: string },
    rpcMode?: boolean,
    proposalMode?: number,
    options?: {
      phase?: 'full' | 'spawn-only'
      authMode?: 'psk' | 'dual'
      keyIds?: { initKeyId: string; respKeyId: string }
      /** RFC 7383 negotiation (wasm_backend.c WASM_FRAGMENTATION). Default true. */
      fragmentation?: boolean
      /** Negotiate a real CHILD_SA via the stub kernel (WASM_CHILDSA=1). */
      childSa?: boolean
      /** TEST/VERIFICATION HOOK ONLY — see _spawnWorker's kemOverride doc. */
      kemOverride?: string
      /** Optional independent responder proposal for the local peer exercise. */
      responderKemOverride?: string
      /** RFC 8784 PPK (WASM_PPK_ID / WASM_PPK / WASM_PPK_REQUIRED in each peer's ENV at INIT). */
      ppk?: VpnPpkOptions
      /** Rekey the running tunnel (WASM_IKE_REKEY_SECS / WASM_CHILD_REKEY_SECS, initiator only). */
      rekey?: VpnRekeyOptions
      /** Composite ML-DSA on both peers: each daemon holds its own key at /etc/ipsec.d/private/<role>.key. */
      compositeKeys?: boolean
    }
  ): Promise<void> {
    if (this.initWorker) return Promise.resolve()

    this._epoch++
    this.resetNetQueues()
    this._phase = options?.phase ?? 'full'
    this._fragmentation = options?.fragmentation ?? true
    this._childSa = options?.childSa ?? false
    this.setState('LOADING')
    this._readyCount = 0
    this._keysReadyCount = 0
    this.packetCount = 0
    useVpnPacketStore.getState().clear()

    const initPsk = pskOpts?.initPsk ?? 'pqc-wasm-demo-key-2026'
    const respPsk = pskOpts?.respPsk ?? 'pqc-wasm-demo-key-2026'

    this.initPkcs11Sab = new SharedArrayBuffer(65536)
    this.respPkcs11Sab = new SharedArrayBuffer(65536)
    this.initNetSab = new SharedArrayBuffer(65536)
    this.respNetSab = new SharedArrayBuffer(65536)

    const useRpcMode = rpcMode ?? false
    const usePropMode = proposalMode ?? 0
    this._authMode = options?.authMode ?? 'psk'

    const readyPromise =
      this._phase === 'spawn-only'
        ? new Promise<void>((resolve, reject) => {
            this._keysReadyResolve = resolve
            this._keysReadyReject = reject
          })
        : Promise.resolve()

    const loadEpoch = this._epoch
    this._clearLoadTimer()
    this._loadTimer = setTimeout(() => {
      this._loadTimer = null
      if (loadEpoch !== this._epoch || this.state !== 'LOADING') return
      this._fail(
        `[BRIDGE] strongSwan did not finish loading within ${Math.round(STRONGSWAN_LOAD_TIMEOUT_MS / 1000)} s; still ${this._loadingStage()}.`
      )
    }, STRONGSWAN_LOAD_TIMEOUT_MS)

    const initKeyId = options?.keyIds?.initKeyId
    const respKeyId = options?.keyIds?.respKeyId

    this.initWorker = this._spawnWorker(
      initConfigs,
      this.initPkcs11Sab,
      this.initNetSab,
      'initiator',
      initPsk,
      useRpcMode,
      usePropMode,
      this._authMode,
      initKeyId, // local for initiator
      respKeyId, // remote for initiator
      options?.kemOverride,
      {
        ppk: options?.ppk && {
          id: options.ppk.id,
          secret: options.ppk.initiatorSecret,
          required: options.ppk.required,
        },
        rekey: options?.rekey,
        privKeyFile: options?.compositeKeys ? '/etc/ipsec.d/private/initiator.key' : undefined,
      }
    )
    this.respWorker = this._spawnWorker(
      respConfigs,
      this.respPkcs11Sab,
      this.respNetSab,
      'responder',
      respPsk,
      useRpcMode,
      usePropMode,
      this._authMode,
      respKeyId, // local for responder
      initKeyId, // remote for responder
      options?.responderKemOverride ?? options?.kemOverride,
      {
        ppk: options?.ppk && {
          id: options.ppk.id,
          secret: options.ppk.responderSecret,
          required: options.ppk.required,
        },
        privKeyFile: options?.compositeKeys ? '/etc/ipsec.d/private/responder.key' : undefined,
      }
    )
    return readyPromise
  }

  /**
   * Post START to both workers — used after spawn-only init + panel-driven
   * provisioning to actually run charon.
   * keyIds: required for ML-DSA dual auth so wasm_setup_config builds
   * ID_KEY_ID identities (env vars WASM_LOCAL_KEYID/REMOTE_KEYID).
   */
  public start(keyIds?: { initKeyId: string; respKeyId: string }) {
    if (!this.initWorker || !this.respWorker) {
      this.dispatchLog({ level: 'error', text: '[BRIDGE] start() called before init()' })
      return
    }
    if (this.state === 'RUNNING') return
    this.dispatchLog({ level: 'info', text: '[BRIDGE] Starting charon daemons (deferred)...' })
    this.initWorker.postMessage({
      type: 'START',
      payload: keyIds ? { localKeyId: keyIds.initKeyId, remoteKeyId: keyIds.respKeyId } : undefined,
    })
    this.respWorker.postMessage({
      type: 'START',
      payload: keyIds ? { localKeyId: keyIds.respKeyId, remoteKeyId: keyIds.initKeyId } : undefined,
    })
    this.setState('RUNNING')
  }

  /**
   * Write files into a worker's WASM filesystem post-INIT. Used by the
   * worker-driven cert provisioning flow to land cert PEMs at
   * /etc/ipsec.d/certs/<role>.crt before charon starts.
   */
  public writeFiles(role: 'initiator' | 'responder', files: Record<string, string>) {
    const worker = role === 'initiator' ? this.initWorker : this.respWorker
    if (!worker) {
      this.dispatchLog({
        level: 'error',
        text: `[BRIDGE] writeFiles(${role}): worker not initialized`,
      })
      return
    }
    worker.postMessage({ type: 'WRITE_FILES', payload: { files } })
  }

  public destroy() {
    this._clearLoadTimer()
    // Bump the epoch so late messages/errors from the terminated workers are ignored.
    this._epoch++
    this.resetNetQueues()
    this._keysReadyResolve = null
    this._keysReadyReject = null
    if (this.initWorker) {
      this.initWorker.terminate()
      this.initWorker = null
    }
    if (this.respWorker) {
      this.respWorker.terminate()
      this.respWorker = null
    }
    this.initPkcs11Sab = null
    this.respPkcs11Sab = null
    this.initNetSab = null
    this.respNetSab = null
    this.setState('UNINITIALIZED')
  }

  private resetNetQueues(): void {
    // Wake any wait still pending on the old buffers: its worker may be gone, so nothing else would settle it.
    // The woken callback sees the new epoch and returns without touching the fresh queues.
    for (const sab of [this.initNetSab, this.respNetSab]) {
      if (sab) Atomics.notify(new Int32Array(sab, 0, 1), 0)
    }
    this.netQueue = { initiator: [], responder: [] }
    this.netWaiting = { initiator: false, responder: false }
  }

  /** Writes queued packets into `target`'s slot, one at a time, each only once the worker took the last. */
  private pumpNet(target: 'initiator' | 'responder', epoch: number): void {
    if (epoch !== this._epoch) return // an older session: the queues now belong to a newer one
    const queue = this.netQueue[target]
    const sab = target === 'responder' ? this.respNetSab : this.initNetSab
    if (!sab) {
      queue.length = 0
      return
    }
    if (this.netWaiting[target]) return
    const i32 = new Int32Array(sab, 0, 6)
    const bytes = new Uint8Array(sab)
    while (queue.length) {
      const flag = Atomics.load(i32, 0)
      if (flag !== 0) {
        // The worker has not copied the previous packet out yet: wait for it to clear the flag.
        this.netWaiting[target] = true
        const resume = () => {
          if (epoch !== this._epoch) return // a later session reset the queues; nothing of ours is left
          this.netWaiting[target] = false
          this.pumpNet(target, epoch)
        }
        const waitAsync = (
          Atomics as unknown as {
            waitAsync?: (
              a: Int32Array,
              i: number,
              v: number
            ) => { async: boolean; value: Promise<string> | string }
          }
        ).waitAsync
        if (typeof waitAsync === 'function') {
          const r = waitAsync(i32, 0, flag) // wait on the value seen, so an unexpected one cannot spin
          if (r.async) void (r.value as Promise<string>).then(resume)
          else queueMicrotask(resume)
        } else {
          setTimeout(resume, 1)
        }
        return
      }
      const p = queue.shift()!
      i32[1] = p.pkt.length
      i32[2] = p.srcIp
      i32[3] = p.srcPort
      i32[4] = p.destIp
      i32[5] = p.destPort
      bytes.set(p.pkt, 24)
      Atomics.store(i32, 0, 1) // PACKET_READY
      Atomics.notify(i32, 0, 1) // wake blocked poll/recvfrom
    }
  }
}

export const strongSwanEngine = new StrongSwanEngine()
