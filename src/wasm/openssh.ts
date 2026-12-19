// SPDX-License-Identifier: AGPL-3.0-only
//
// openssh.ts — softhsmv3-driven SSH handshake engine.
//
// Replaces the old Web Worker / SharedArrayBuffer approach with direct calls
// to softhsmv3 PKCS#11 helpers.  All key material is generated inside the
// token; private key bytes never leave the HSM boundary.

import type { SoftHSMModule } from '@pqctoday/softhsm-wasm'
import type { Pkcs11LogEntry } from './softhsm'
import {
  hsm_generateEdDSAKeyPair,
  hsm_generateECKeyPair,
  hsm_generateMLDSAKeyPair,
  hsm_generateMLKEMKeyPair,
  hsm_generateSLHDSAKeyPair,
  hsm_ecdhDerive,
  hsm_eddsaSign,
  hsm_signBytesMLDSA,
  hsm_signBytesSLHDSA,
  hsm_encapsulate,
  hsm_decapsulate,
  hsm_eddsaVerify,
  hsm_signBytesEdDSA,
  hsm_eddsaVerifyBytes,
  hsm_verifyBytesMLDSA,
  hsm_slhdsaVerifyBytes,
  hsm_extractECPoint,
  hsm_extractKeyValue,
  hsm_digest,
  CKM_SHA256,
  CKM_SHA384,
  CKP_SLH_DSA_SHA2_128S,
  CKP_SLH_DSA_SHA2_128F,
  CKP_SLH_DSA_SHAKE_128S,
  CKP_SLH_DSA_SHAKE_128F,
  CKP_SLH_DSA_SHA2_256S,
  CKP_SLH_DSA_SHA2_256F,
  CKP_SLH_DSA_SHAKE_256S,
  CKP_SLH_DSA_SHAKE_256F,
  createLoggingProxy,
} from './softhsm'

import { sshKexMessageNames } from './sshKexNames'

export { sshKexMessageNames }

// CKD_NULL is not exported from softhsm.ts so we declare our own alias.
const CKD_NULL_VALUE = 0x00000001

// ── SSH wire framing helpers ──────────────────────────────────────────────────

function sshUint32(n: number): Uint8Array {
  const b = new Uint8Array(4)
  const v = new DataView(b.buffer)
  v.setUint32(0, n, false)
  return b
}

function sshString(data: Uint8Array): Uint8Array {
  return concat(sshUint32(data.length), data)
}

function concat(...arrs: Uint8Array[]): Uint8Array {
  const total = arrs.reduce((s, a) => s + a.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const a of arrs) {
    out.set(a, off)
    off += a.length
  }
  return out
}

// ── Public types ─────────────────────────────────────────────────────────────

export interface SshOperationChecks {
  outcome: 'passed' | 'failed' | 'error'
  shared_secret_equal: boolean | null
  host_signature_valid: boolean | null
  client_signature_valid: boolean | null
}

export interface SshHandshakeResult {
  /** Model operation checks, not evidence of an SSH network connection. */
  operation_checks?: SshOperationChecks
  connection_ok: boolean
  quantum_safe: boolean
  host_key_algorithm: string
  client_auth_algorithm: string
  kex_algorithm: string
  host_pubkey_bytes: number
  client_pubkey_bytes: number
  kex_share_bytes: number
  kex_reply_share_bytes: number
  host_sig_bytes: number
  client_sig_bytes: number
  auth_ms: number
  keygen_ms: number
  kex_ms: number
  host_sig_ms: number
  client_sig_ms: number
  pkcs11_host_backed: boolean
  pkcs11_client_backed: boolean
  token_module: string
  wire_packets: SshWirePacket[]
  error?: string
}

export interface SshWirePacket {
  direction: 'C→S' | 'S→C'
  msgType: string
  msgNum: number
  sizeBytes: number
  hexPreview: string
}

/**
 * SSH KEX algorithms exposed by this engine. Every id is the method name the
 * IANA SSH key exchange registry carries — nothing here is a local invention.
 *
 * Classical:
 *   - curve25519-sha256                  RFC 8731 (X25519 only)
 *
 * Hybrid ML-KEM + classical (RFC 10042, Informational, August 2026):
 *   - mlkem768x25519-sha256              (OpenSSH default since 10.0)
 *   - mlkem768nistp256-sha256
 *   - mlkem1024nistp384-sha384
 *
 * Pure ML-KEM (draft-harrison-sshm-mlkem-04, an individual Internet-Draft; the
 * CNSA 2.0 SSH profile requires mlkem1024-sha384):
 *   - mlkem512-sha256
 *   - mlkem768-sha256
 *   - mlkem1024-sha384
 */
export type SshKexAlg =
  | 'curve25519-sha256'
  | 'mlkem768x25519-sha256'
  | 'mlkem768nistp256-sha256'
  | 'mlkem1024nistp384-sha384'
  | 'mlkem512-sha256'
  | 'mlkem768-sha256'
  | 'mlkem1024-sha384'

/**
 * Ids this engine used before 2026-12-18, mapped to the registered method name
 * of the same algorithm, so an old `?alg=` link still opens the right choice.
 * Three earlier options (ML-KEM-512 or ML-KEM-1024 with X25519, ML-KEM-512 with
 * P-256) had no specification behind them and were removed; their links open
 * the default hybrid.
 */
export const SSH_KEX_LEGACY_IDS: Readonly<Record<string, SshKexAlg>> = {
  'mlkem768-curve25519-sha256': 'mlkem768x25519-sha256',
  'mlkem768-nistp256-sha256': 'mlkem768nistp256-sha256',
  mlkem768: 'mlkem768-sha256',
  mlkem1024: 'mlkem1024-sha384',
  'mlkem512-curve25519-sha256': 'mlkem768x25519-sha256',
  'mlkem1024-curve25519-sha256': 'mlkem768x25519-sha256',
  'mlkem512-nistp256-sha256': 'mlkem768x25519-sha256',
}

/**
 * SSH host-key signature algorithms exposed by this engine.
 *
 * The 8 `ssh-slh-dsa-*` ids are every FIPS 205 parameter set the connector's
 * openssh-pkcs11/patches/ssh-slhdsa.c actually implements (2026-08-31 SLH-DSA
 * UI wiring) — the 128-/256-bit SHA2 and SHAKE variants in both `s` (small
 * signature) and `f` (fast) modes. The 192-bit sets (SHA2/SHAKE-192s/192f)
 * are deliberately absent: draft-josefsson-ssh-sphincs-02 (the wire-name
 * source) defines no standalone SSH algorithm name for them.
 */
export type SshHostKeyAlg =
  | 'ssh-ed25519'
  | 'ssh-mldsa-44'
  | 'ssh-mldsa-65'
  | 'ssh-mldsa-87'
  | 'ssh-slh-dsa-sha2-128s'
  | 'ssh-slh-dsa-sha2-128f'
  | 'ssh-slh-dsa-shake-128s'
  | 'ssh-slh-dsa-shake-128f'
  | 'ssh-slh-dsa-sha2-256s'
  | 'ssh-slh-dsa-sha2-256f'
  | 'ssh-slh-dsa-shake-256s'
  | 'ssh-slh-dsa-shake-256f'

export interface SshHandshakeConfig {
  kex: SshKexAlg
  hostKey: SshHostKeyAlg
}

/**
 * Back-compat alias — the engine used to take a coarse `'classical' | 'pqc'`
 * mode. Existing callers can still pass the string; we map it to the
 * structured config they would have gotten before.
 */
export type SshAlgoMode = 'classical' | 'pqc'

export const SSH_KEX_OPTIONS: ReadonlyArray<{
  id: SshKexAlg
  label: string
  family: 'classical' | 'hybrid' | 'pure'
  /** The document that defines the method name. */
  spec: string
  /** Public-share bytes shipped by the client in KEX_ECDH_INIT (Q_C in RFC 8731, C_INIT in RFC 10042). */
  clientShareBytes: number
  /** Reply share bytes shipped by the server in KEX_ECDH_REPLY (Q_S in RFC 8731, S_REPLY in RFC 10042). */
  serverShareBytes: number
}> = [
  {
    id: 'curve25519-sha256',
    label: 'curve25519-sha256 (classical)',
    family: 'classical',
    spec: 'RFC 8731',
    clientShareBytes: 32,
    serverShareBytes: 32,
  },
  {
    id: 'mlkem768x25519-sha256',
    label: 'mlkem768x25519-sha256 (hybrid)',
    family: 'hybrid',
    spec: 'RFC 10042',
    clientShareBytes: 1184 + 32,
    serverShareBytes: 1088 + 32,
  },
  {
    id: 'mlkem768nistp256-sha256',
    label: 'mlkem768nistp256-sha256 (hybrid)',
    family: 'hybrid',
    spec: 'RFC 10042',
    clientShareBytes: 1184 + 65,
    serverShareBytes: 1088 + 65,
  },
  {
    id: 'mlkem1024nistp384-sha384',
    label: 'mlkem1024nistp384-sha384 (hybrid)',
    family: 'hybrid',
    spec: 'RFC 10042',
    clientShareBytes: 1568 + 97,
    serverShareBytes: 1568 + 97,
  },
  {
    id: 'mlkem512-sha256',
    label: 'mlkem512-sha256 (pure ML-KEM)',
    family: 'pure',
    spec: 'draft-harrison-sshm-mlkem-04',
    clientShareBytes: 800,
    serverShareBytes: 768,
  },
  {
    id: 'mlkem768-sha256',
    label: 'mlkem768-sha256 (pure ML-KEM)',
    family: 'pure',
    spec: 'draft-harrison-sshm-mlkem-04',
    clientShareBytes: 1184,
    serverShareBytes: 1088,
  },
  {
    id: 'mlkem1024-sha384',
    label: 'mlkem1024-sha384 (pure ML-KEM)',
    family: 'pure',
    spec: 'draft-harrison-sshm-mlkem-04',
    clientShareBytes: 1568,
    serverShareBytes: 1568,
  },
]

/**
 * The checks draft-harrison-sshm-mlkem-04 requires of the server on C_INIT: the length of the
 * negotiated ML-KEM variant, then the encapsulation key check of FIPS 203 section 7.2 (every
 * 12-bit coefficient ahead of the 32-byte seed is below q = 3329). Returns what is wrong, or null.
 */
export function mlkemClientShareProblem(share: Uint8Array, expectedBytes: number): string | null {
  if (share.length !== expectedBytes) {
    return `C_INIT is ${share.length} bytes, expected ${expectedBytes}`
  }
  for (let i = 0; i + 2 < share.length - 32; i += 3) {
    const first = share[i] | ((share[i + 1] & 0x0f) << 8)
    const second = (share[i + 1] >> 4) | (share[i + 2] << 4)
    if (first >= 3329 || second >= 3329) {
      return 'C_INIT fails the FIPS 203 encapsulation key check'
    }
  }
  return null
}

/**
 * The CNSA 2.0 profile for SSH (draft-becker-cnsa2-ssh-profile-08, an
 * Independent Submission with the RFC Editor): ML-KEM-1024 alone for key
 * exchange, ML-DSA-87 for host and user authentication, AES-256-GCM for the
 * session. The session cipher is outside what this engine models.
 */
export const SSH_CNSA2_PRESET: SshHandshakeConfig = {
  kex: 'mlkem1024-sha384',
  hostKey: 'ssh-mldsa-87',
}

export const SSH_HOST_KEY_OPTIONS: ReadonlyArray<{ id: SshHostKeyAlg; label: string }> = [
  { id: 'ssh-ed25519', label: 'ssh-ed25519 (classical)' },
  { id: 'ssh-mldsa-44', label: 'ssh-mldsa-44 (PQC)' },
  { id: 'ssh-mldsa-65', label: 'ssh-mldsa-65 (PQC)' },
  { id: 'ssh-mldsa-87', label: 'ssh-mldsa-87 (PQC)' },
  // Order matches openssh-pkcs11/wasm-shims/sshd_wasm_main.c's HOSTKEY_VARIANTS[] table.
  { id: 'ssh-slh-dsa-sha2-128s', label: 'ssh-slh-dsa-sha2-128s (PQC)' },
  { id: 'ssh-slh-dsa-sha2-128f', label: 'ssh-slh-dsa-sha2-128f (PQC)' },
  { id: 'ssh-slh-dsa-shake-128s', label: 'ssh-slh-dsa-shake-128s (PQC)' },
  { id: 'ssh-slh-dsa-shake-128f', label: 'ssh-slh-dsa-shake-128f (PQC)' },
  { id: 'ssh-slh-dsa-sha2-256s', label: 'ssh-slh-dsa-sha2-256s (PQC)' },
  { id: 'ssh-slh-dsa-sha2-256f', label: 'ssh-slh-dsa-sha2-256f (PQC)' },
  { id: 'ssh-slh-dsa-shake-256s', label: 'ssh-slh-dsa-shake-256s (PQC)' },
  { id: 'ssh-slh-dsa-shake-256f', label: 'ssh-slh-dsa-shake-256f (PQC)' },
]

export interface SshHsmBinding {
  module: SoftHSMModule
  hSession: number
  onPkcs11?: (e: Pkcs11LogEntry) => void
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function hexPrev(msgNum: number, extra?: Uint8Array): string {
  const base = msgNum.toString(16).padStart(2, '0')
  if (!extra || extra.length === 0) return base
  const tail = Array.from(extra.slice(0, 6))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ')
  return `${base} ${tail}`
}

// Convert Uint8Array to latin-1 string for hsm_eddsaSign (which TextEncoder-encodes it back).
// This retained modeled sign input is UTF-8 of Latin-1 code points, not raw H.
// Verification must use the identical existing sign input; this is not RFC4253 serialization.
function bytesToLatin1(bytes: Uint8Array): string {
  let s = ''
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i])
  return s
}

function stripX25519DerWrapper(raw: Uint8Array): Uint8Array {
  if (raw.length === 34 && raw[0] === 0x04 && raw[1] === 0x20) return raw.slice(2)
  return raw
}

/**
 * Extract the raw uncompressed point bytes for a P-256 public key. softhsmv3
 * returns CKA_EC_POINT as a DER OCTET STRING wrapping the SEC1 point
 * (`04 41 04 X Y` — 67 bytes total). We strip the 2-byte DER prefix to get the
 * 65-byte SEC1 uncompressed point used on the SSH wire.
 */
function stripP256DerWrapper(raw: Uint8Array): Uint8Array {
  if (raw.length === 67 && raw[0] === 0x04 && raw[1] === 0x41) return raw.slice(2)
  return raw
}

/** The same for P-384: `04 61 04 X Y` (99 bytes) down to the 97-byte SEC1 point. */
function stripP384DerWrapper(raw: Uint8Array): Uint8Array {
  if (raw.length === 99 && raw[0] === 0x04 && raw[1] === 0x61) return raw.slice(2)
  return raw
}

// ── Per-algorithm parameter resolution ───────────────────────────────────────

function kexAlgInfo(kex: SshKexAlg): {
  mlkemVariant: 512 | 768 | 1024 | null
  classicalCurve: 'X25519' | 'P-256' | 'P-384' | null
  /** The hash the method name ends in; it derives K and the exchange hash H. */
  hash: 'sha256' | 'sha384'
  isHybrid: boolean
  isPurePqc: boolean
  isClassicalOnly: boolean
} {
  const hybrid = { isHybrid: true, isPurePqc: false, isClassicalOnly: false } as const
  const pure = {
    classicalCurve: null,
    isHybrid: false,
    isPurePqc: true,
    isClassicalOnly: false,
  } as const
  switch (kex) {
    case 'curve25519-sha256':
      return {
        mlkemVariant: null,
        classicalCurve: 'X25519',
        hash: 'sha256',
        isHybrid: false,
        isPurePqc: false,
        isClassicalOnly: true,
      }
    case 'mlkem768x25519-sha256':
      return { mlkemVariant: 768, classicalCurve: 'X25519', hash: 'sha256', ...hybrid }
    case 'mlkem768nistp256-sha256':
      return { mlkemVariant: 768, classicalCurve: 'P-256', hash: 'sha256', ...hybrid }
    case 'mlkem1024nistp384-sha384':
      return { mlkemVariant: 1024, classicalCurve: 'P-384', hash: 'sha384', ...hybrid }
    case 'mlkem512-sha256':
      return { mlkemVariant: 512, hash: 'sha256', ...pure }
    case 'mlkem768-sha256':
      return { mlkemVariant: 768, hash: 'sha256', ...pure }
    case 'mlkem1024-sha384':
      return { mlkemVariant: 1024, hash: 'sha384', ...pure }
  }
}

function hostKeyAlgInfo(hk: SshHostKeyAlg): {
  isClassical: boolean
  mldsaVariant: 44 | 65 | 87 | null
  /** One of the CKP_SLH_DSA_* constants, or null for a non-SLH-DSA host key. */
  slhdsaParamSet: number | null
} {
  switch (hk) {
    case 'ssh-ed25519':
      return { isClassical: true, mldsaVariant: null, slhdsaParamSet: null }
    case 'ssh-mldsa-44':
      return { isClassical: false, mldsaVariant: 44, slhdsaParamSet: null }
    case 'ssh-mldsa-65':
      return { isClassical: false, mldsaVariant: 65, slhdsaParamSet: null }
    case 'ssh-mldsa-87':
      return { isClassical: false, mldsaVariant: 87, slhdsaParamSet: null }
    case 'ssh-slh-dsa-sha2-128s':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHA2_128S }
    case 'ssh-slh-dsa-sha2-128f':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHA2_128F }
    case 'ssh-slh-dsa-shake-128s':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHAKE_128S }
    case 'ssh-slh-dsa-shake-128f':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHAKE_128F }
    case 'ssh-slh-dsa-sha2-256s':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHA2_256S }
    case 'ssh-slh-dsa-sha2-256f':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHA2_256F }
    case 'ssh-slh-dsa-shake-256s':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHAKE_256S }
    case 'ssh-slh-dsa-shake-256f':
      return { isClassical: false, mldsaVariant: null, slhdsaParamSet: CKP_SLH_DSA_SHAKE_256F }
  }
}

/**
 * Generate a host/client PQC signing key pair for the family the selected
 * host-key algorithm belongs to (ML-DSA or SLH-DSA), dispatching to the
 * matching softhsm.ts primitive. Both families' generators share the same
 * `(M, hSession, extractable)` tail shape once the variant/param-set is
 * bound, so callers don't need to branch again after this point.
 */
function generateHostKeyPair(
  M: SoftHSMModule,
  h: number,
  host: ReturnType<typeof hostKeyAlgInfo>,
  extractable: boolean
): { pubHandle: number; privHandle: number } {
  if (host.mldsaVariant !== null) {
    return hsm_generateMLDSAKeyPair(M, h, host.mldsaVariant, extractable)
  }
  if (host.slhdsaParamSet !== null) {
    return hsm_generateSLHDSAKeyPair(M, h, host.slhdsaParamSet, extractable)
  }
  // ssh-ed25519: a classical host key beside a post-quantum key exchange.
  return hsm_generateEdDSAKeyPair(M, h, 'Ed25519', extractable)
}

/**
 * Sign raw bytes with the matching family's C_Sign helper. hsm_signBytesMLDSA
 * and hsm_signBytesSLHDSA both take `(M, hSession, privHandle, data)`, so this
 * is a thin family dispatch, not a behavior change for either.
 */
function signWithHostKeyFamily(
  M: SoftHSMModule,
  h: number,
  host: ReturnType<typeof hostKeyAlgInfo>,
  privHandle: number,
  data: Uint8Array
): Uint8Array {
  if (host.mldsaVariant !== null) return hsm_signBytesMLDSA(M, h, privHandle, data)
  if (host.slhdsaParamSet !== null) return hsm_signBytesSLHDSA(M, h, privHandle, data)
  return hsm_signBytesEdDSA(M, h, privHandle, data)
}

/** Observe the existing verifier RV without changing a module or helper API.
 * Some helpers return false for every nonzero RV; only signature-invalid/length
 * are negative checks. An operational error makes the sample incomplete. */
function checkedVerification(
  M: SoftHSMModule,
  verify: (module: SoftHSMModule) => boolean
): boolean {
  let resultRv: number | undefined
  let cleanupRv: number | undefined
  const observed = new Proxy(M, {
    get(target, property) {
      const value = Reflect.get(target, property)
      if (typeof value !== 'function') return value
      if (
        property === '_C_Verify' ||
        property === '_C_VerifyMessage' ||
        property === '_C_MessageVerifyFinal'
      )
        return (...args: unknown[]) => {
          const rv = Number(Reflect.apply(value, target, args)) >>> 0
          if (property === '_C_MessageVerifyFinal') cleanupRv = rv
          else resultRv = rv
          return rv
        }
      return value.bind(target)
    },
  })
  const valid = verify(observed)
  if (resultRv === undefined) throw new Error('Verification did not complete an operation')
  if (resultRv !== 0 && resultRv !== 0xc0 && resultRv !== 0xc1)
    throw new Error(`Verification operation error 0x${resultRv.toString(16)}`)
  // Let the existing helper release its temporary buffers before reporting a
  // cleanup error. The C++ invalid one-shot path has already ended its context;
  // allow that status only after an observed signature-invalid/length result.
  const endedAfterRejection = cleanupRv === 0x91 && (resultRv === 0xc0 || resultRv === 0xc1)
  if (cleanupRv !== undefined && cleanupRv !== 0 && !endedAfterRejection)
    throw new Error(`Verification operation error 0x${cleanupRv.toString(16)}`)
  if (valid !== (resultRv === 0))
    throw new Error('Verification result disagrees with operation status')
  return valid
}
function equalSecrets(a: Uint8Array, b: Uint8Array): boolean {
  // 32 bytes for ML-KEM, X25519, P-256 and SHA-256; 48 for P-384 and SHA-384.
  return (
    (a.length === 32 || a.length === 48) &&
    a.length === b.length &&
    a.every((value, i) => value === b.at(i))
  )
}
function operationChecks(shared: boolean, host: boolean, client: boolean): SshOperationChecks {
  return {
    outcome: shared && host && client ? 'passed' : 'failed',
    shared_secret_equal: shared,
    host_signature_valid: host,
    client_signature_valid: client,
  }
}
function verifyWithHostKeyFamily(
  M: SoftHSMModule,
  h: number,
  host: ReturnType<typeof hostKeyAlgInfo>,
  pub: number,
  message: Uint8Array,
  signature: Uint8Array
): boolean {
  return checkedVerification(M, (module) => {
    if (host.mldsaVariant !== null) return hsm_verifyBytesMLDSA(module, h, pub, message, signature)
    if (host.slhdsaParamSet !== null)
      return hsm_slhdsaVerifyBytes(module, h, pub, message, signature)
    return hsm_eddsaVerifyBytes(module, h, pub, message, signature)
  })
}

// ── Classical handshake (curve25519-sha256 + ssh-ed25519) ────────────────────

async function runClassical(
  M: SoftHSMModule,
  h: number,
  config: SshHandshakeConfig,
  executed: SshOperationChecks
): Promise<SshHandshakeResult> {
  if (config.hostKey !== 'ssh-ed25519')
    throw new Error('Modeled classical key exchange requires the offered Ed25519 host-key profile')
  const kexInitBytes = 104

  const t0 = performance.now()

  // Key generation phase
  const hostEd = hsm_generateEdDSAKeyPair(M, h, 'Ed25519', false)
  const clientEd = hsm_generateEdDSAKeyPair(M, h, 'Ed25519', false)
  const serverX = hsm_generateECKeyPair(M, h, 'X25519', false)
  const clientX = hsm_generateECKeyPair(M, h, 'X25519', false)

  const t1 = performance.now()

  // Extract public keys
  const serverX25519Pub = hsm_extractECPoint(M, h, serverX.pubHandle)
  const clientX25519Pub = hsm_extractECPoint(M, h, clientX.pubHandle)

  const serverX25519Raw = stripX25519DerWrapper(serverX25519Pub)
  const clientX25519Raw = stripX25519DerWrapper(clientX25519Pub)

  const hostEd25519Pub = hsm_extractECPoint(M, h, hostEd.pubHandle)
  const hostEd25519Raw = stripX25519DerWrapper(hostEd25519Pub)

  // KEX phase: ECDH derive on both sides
  const serverDerived = hsm_ecdhDerive(
    M,
    h,
    serverX.privHandle,
    clientX25519Raw,
    CKD_NULL_VALUE,
    undefined,
    { keyLen: 32, extractable: true }
  )
  const clientDerived = hsm_ecdhDerive(
    M,
    h,
    clientX.privHandle,
    serverX25519Raw,
    CKD_NULL_VALUE,
    undefined,
    { keyLen: 32, extractable: true }
  )

  const serverSS = hsm_extractKeyValue(M, h, serverDerived)
  const clientSS = hsm_extractKeyValue(M, h, clientDerived)
  const sharedEqual = equalSecrets(serverSS, clientSS)
  executed.shared_secret_equal = sharedEqual

  // Retained model hash input; not the complete RFC4253 exchange transcript.
  const enc = new TextEncoder()
  const K_S = concat(sshString(enc.encode(config.hostKey)), sshString(hostEd25519Raw))
  const Q_C = sshString(clientX25519Raw)
  const Q_S = sshString(serverX25519Raw)
  const K = sshString(serverSS)
  const hashInput = concat(sshString(K_S), Q_C, Q_S, K)
  const H = hsm_digest(M, h, hashInput, CKM_SHA256)
  const clientH = hsm_digest(
    M,
    h,
    concat(sshString(K_S), Q_C, Q_S, sshString(clientSS)),
    CKM_SHA256
  )

  const t2 = performance.now()

  // Host signature
  const hostSig = hsm_eddsaSign(M, h, hostEd.privHandle, bytesToLatin1(H))
  const t3 = performance.now()

  // Client signature (userauth)
  const clientSig = hsm_eddsaSign(M, h, clientEd.privHandle, bytesToLatin1(clientH))
  const t4 = performance.now()
  const hostValid = checkedVerification(M, (module) =>
    hsm_eddsaVerify(module, h, hostEd.pubHandle, bytesToLatin1(clientH), hostSig)
  )
  executed.host_signature_valid = hostValid
  const clientValid = checkedVerification(M, (module) =>
    hsm_eddsaVerify(module, h, clientEd.pubHandle, bytesToLatin1(H), clientSig)
  )
  executed.client_signature_valid = clientValid
  const checks = operationChecks(sharedEqual, hostValid, clientValid)
  const t5 = performance.now()

  // Wire packets
  const host_pubkey_bytes = 4 + config.hostKey.length + 4 + 32
  // Raw Q_C / Q_S, as in the hybrid path — the 4-byte string length is
  // added where the packet sizes are built.
  const kex_share_bytes = 32
  const kex_reply_share_bytes = 32
  const host_sig_bytes = hostSig.length
  const client_sig_bytes = clientSig.length
  const client_pubkey_bytes = host_pubkey_bytes

  const replySize = 4 + host_pubkey_bytes + 4 + kex_reply_share_bytes + 4 + host_sig_bytes

  const wire_packets: SshWirePacket[] = [
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_KEXINIT',
      msgNum: 20,
      sizeBytes: kexInitBytes,
      hexPreview: hexPrev(20),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_KEXINIT',
      msgNum: 20,
      sizeBytes: kexInitBytes,
      hexPreview: hexPrev(20),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_KEX_ECDH_INIT',
      msgNum: 30,
      sizeBytes: 4 + kex_share_bytes,
      hexPreview: hexPrev(30, clientX25519Raw),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_KEX_ECDH_REPLY',
      msgNum: 31,
      sizeBytes: replySize,
      hexPreview: hexPrev(31, hostEd25519Raw),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_NEWKEYS',
      msgNum: 21,
      sizeBytes: 1,
      hexPreview: hexPrev(21),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_NEWKEYS',
      msgNum: 21,
      sizeBytes: 1,
      hexPreview: hexPrev(21),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_SERVICE_REQUEST',
      msgNum: 5,
      sizeBytes: 15,
      hexPreview: hexPrev(5),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_USERAUTH_REQUEST',
      msgNum: 50,
      sizeBytes: 4 + 4 + 14 + 4 + client_sig_bytes,
      hexPreview: hexPrev(50),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_USERAUTH_SUCCESS',
      msgNum: 52,
      sizeBytes: 1,
      hexPreview: hexPrev(52),
    },
  ]

  return {
    connection_ok: checks.outcome === 'passed',
    operation_checks: checks,
    quantum_safe: false,
    host_key_algorithm: config.hostKey,
    client_auth_algorithm: config.hostKey,
    kex_algorithm: config.kex,
    host_pubkey_bytes,
    client_pubkey_bytes,
    kex_share_bytes,
    kex_reply_share_bytes,
    host_sig_bytes,
    client_sig_bytes,
    auth_ms: t5 - t0,
    keygen_ms: t1 - t0,
    kex_ms: t2 - t1,
    host_sig_ms: t3 - t2,
    client_sig_ms: t4 - t3,
    pkcs11_host_backed: true,
    pkcs11_client_backed: true,
    token_module: 'softhsmv3 (WASM)',
    wire_packets: checks.outcome === 'passed' ? wire_packets : [],
  }
}

// ── PQC handshake (ML-KEM KEX + ML-DSA, SLH-DSA or Ed25519 host key) ─────────
//
// Handles hybrid (ML-KEM + classical X25519/P-256/P-384, RFC 10042) and pure
// ML-KEM (draft-harrison-sshm-mlkem; mlkem1024-sha384 is the CNSA 2.0 SSH
// profile's key exchange) modes against any of the
// three ML-DSA host-key parameter sets, or any of the 8 SLH-DSA parameter sets
// (generateHostKeyPair/signWithHostKeyFamily dispatch on config.hostKey's family),
// or the classical ssh-ed25519 host key that stock OpenSSH pairs with its
// post-quantum key exchange by default.

async function runPqc(
  M: SoftHSMModule,
  h: number,
  config: SshHandshakeConfig,
  executed: SshOperationChecks
): Promise<SshHandshakeResult> {
  const kex = kexAlgInfo(config.kex)
  const host = hostKeyAlgInfo(config.hostKey)
  if (kex.mlkemVariant === null) {
    throw new Error(`runPqc invoked on non-PQC KEX ${config.kex}`)
  }

  const kexInitBytes = 112

  const t0 = performance.now()

  // Key generation phase — dispatches to ML-DSA or SLH-DSA generation
  // depending on which family config.hostKey belongs to.
  const hostDsa = generateHostKeyPair(M, h, host, false)
  const clientDsa = generateHostKeyPair(M, h, host, false)
  const clientKem = hsm_generateMLKEMKeyPair(M, h, kex.mlkemVariant, true)

  // Classical ECDH key pairs only generated for hybrid modes.
  const serverEc = kex.classicalCurve
    ? hsm_generateECKeyPair(M, h, kex.classicalCurve, false)
    : null
  const clientEc = kex.classicalCurve
    ? hsm_generateECKeyPair(M, h, kex.classicalCurve, false)
    : null

  const t1 = performance.now()

  // Extract public keys
  // ML-KEM public key: CKA_VALUE on public key object.
  const clientKemPub = hsm_extractKeyValue(M, h, clientKem.pubHandle)

  // Classical EC public keys (X25519: raw 32B; P-256 / P-384: SEC1 uncompressed 65B / 97B).
  let serverEcRaw: Uint8Array | null = null
  let clientEcRaw: Uint8Array | null = null
  if (serverEc && clientEc && kex.classicalCurve) {
    const stripper =
      kex.classicalCurve === 'X25519'
        ? stripX25519DerWrapper
        : kex.classicalCurve === 'P-384'
          ? stripP384DerWrapper
          : stripP256DerWrapper
    serverEcRaw = stripper(hsm_extractECPoint(M, h, serverEc.pubHandle))
    clientEcRaw = stripper(hsm_extractECPoint(M, h, clientEc.pubHandle))
  }

  // Client init share = ML-KEM pub (+ classical pub if hybrid)
  const clientInitShare = clientEcRaw ? concat(clientKemPub, clientEcRaw) : clientKemPub
  const kex_share_bytes = clientInitShare.length

  // Server: for ML-KEM alone, check the client's key before using it (draft-harrison-sshm-mlkem-04)
  if (kex.isPurePqc) {
    const problem = mlkemClientShareProblem(
      clientInitShare,
      SSH_KEX_OPTIONS.find((o) => o.id === config.kex)!.clientShareBytes
    )
    if (problem) throw new Error(`SSH_DISCONNECT_KEY_EXCHANGE_FAILED: ${problem}`)
  }

  // Server: encapsulate to client's ML-KEM public key
  const { ciphertextBytes: kemCt, secretHandle: kemSSHandle } = hsm_encapsulate(
    M,
    h,
    clientKem.pubHandle,
    kex.mlkemVariant
  )
  const SS_pq = hsm_extractKeyValue(M, h, kemSSHandle)
  const clientKemSSHandle = hsm_decapsulate(M, h, clientKem.privHandle, kemCt, kex.mlkemVariant)
  const clientSS_pq = hsm_extractKeyValue(M, h, clientKemSSHandle)

  // Classical ECDH (hybrid only). The shared secret is the curve's field size.
  const ecSecretLen = kex.classicalCurve === 'P-384' ? 48 : 32
  let SS_classical: Uint8Array | null = null
  let clientSS_classical: Uint8Array | null = null
  if (serverEc && clientEcRaw) {
    const serverDerived = hsm_ecdhDerive(
      M,
      h,
      serverEc.privHandle,
      clientEcRaw,
      CKD_NULL_VALUE,
      undefined,
      { keyLen: ecSecretLen, extractable: true }
    )
    SS_classical = hsm_extractKeyValue(M, h, serverDerived)
    if (!clientEc || !serverEcRaw) throw new Error('Missing modeled hybrid peer key')
    const clientDerived = hsm_ecdhDerive(
      M,
      h,
      clientEc.privHandle,
      serverEcRaw,
      CKD_NULL_VALUE,
      undefined,
      { keyLen: ecSecretLen, extractable: true }
    )
    clientSS_classical = hsm_extractKeyValue(M, h, clientDerived)
  }

  // K derivation:
  //   hybrid: K = HASH(SS_pq || SS_classical), HASH being the one the method names (RFC 10042)
  //   pure ML-KEM: K = SS_pq itself — the draft feeds K_PQ into H unhashed
  const kexHash = kex.hash === 'sha384' ? CKM_SHA384 : CKM_SHA256
  const K = SS_classical ? hsm_digest(M, h, concat(SS_pq, SS_classical), kexHash) : SS_pq
  const clientK = clientSS_classical
    ? hsm_digest(M, h, concat(clientSS_pq, clientSS_classical), kexHash)
    : clientSS_pq
  const sharedEqual =
    equalSecrets(SS_pq, clientSS_pq) &&
    (!SS_classical || (!!clientSS_classical && equalSecrets(SS_classical, clientSS_classical))) &&
    equalSecrets(K, clientK)

  executed.shared_secret_equal = sharedEqual

  // Server reply: ML-KEM ciphertext (+ classical pub if hybrid)
  const serverReplyShare = serverEcRaw ? concat(kemCt, serverEcRaw) : kemCt
  const kex_reply_share_bytes = serverReplyShare.length

  const t2 = performance.now()

  // Exchange hash H
  const enc = new TextEncoder()
  // ML-DSA and SLH-DSA public keys are CKA_VALUE; Ed25519's is the EC point.
  const host_dsa_pub_raw = host.isClassical
    ? stripX25519DerWrapper(hsm_extractECPoint(M, h, hostDsa.pubHandle))
    : hsm_extractKeyValue(M, h, hostDsa.pubHandle)
  const K_S = concat(sshString(enc.encode(config.hostKey)), sshString(host_dsa_pub_raw))
  const Q_C = sshString(clientInitShare)
  const Q_S = sshString(serverReplyShare)
  const K_wrapped = sshString(K)
  const hashInput = concat(sshString(K_S), Q_C, Q_S, K_wrapped)
  const H = hsm_digest(M, h, hashInput, kexHash)
  const clientH = hsm_digest(M, h, concat(sshString(K_S), Q_C, Q_S, sshString(clientK)), kexHash)

  // Host signature (ML-DSA or SLH-DSA, per config.hostKey's family)
  const hostSig = signWithHostKeyFamily(M, h, host, hostDsa.privHandle, H)
  const t3 = performance.now()

  // Client signature (same family as the host key)
  const clientSig = signWithHostKeyFamily(M, h, host, clientDsa.privHandle, clientH)
  const t4 = performance.now()
  const hostValid = verifyWithHostKeyFamily(M, h, host, hostDsa.pubHandle, clientH, hostSig)
  executed.host_signature_valid = hostValid
  const clientValid = verifyWithHostKeyFamily(M, h, host, clientDsa.pubHandle, H, clientSig)
  executed.client_signature_valid = clientValid
  const checks = operationChecks(sharedEqual, hostValid, clientValid)
  const t5 = performance.now()

  const host_pubkey_bytes = 4 + config.hostKey.length + 4 + host_dsa_pub_raw.length
  const client_pubkey_bytes = host_pubkey_bytes
  const host_sig_bytes = hostSig.length
  const client_sig_bytes = clientSig.length

  const replySize = 4 + host_pubkey_bytes + 4 + kex_reply_share_bytes + 4 + host_sig_bytes

  const wire_packets: SshWirePacket[] = [
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_KEXINIT',
      msgNum: 20,
      sizeBytes: kexInitBytes,
      hexPreview: hexPrev(20),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_KEXINIT',
      msgNum: 20,
      sizeBytes: kexInitBytes,
      hexPreview: hexPrev(20),
    },
    {
      direction: 'C→S',
      msgType: sshKexMessageNames(config.kex).init,
      msgNum: 30,
      sizeBytes: 4 + kex_share_bytes,
      hexPreview: hexPrev(30, clientInitShare),
    },
    {
      direction: 'S→C',
      msgType: sshKexMessageNames(config.kex).reply,
      msgNum: 31,
      sizeBytes: replySize,
      hexPreview: hexPrev(31, host_dsa_pub_raw),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_NEWKEYS',
      msgNum: 21,
      sizeBytes: 1,
      hexPreview: hexPrev(21),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_NEWKEYS',
      msgNum: 21,
      sizeBytes: 1,
      hexPreview: hexPrev(21),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_SERVICE_REQUEST',
      msgNum: 5,
      sizeBytes: 15,
      hexPreview: hexPrev(5),
    },
    {
      direction: 'C→S',
      msgType: 'SSH_MSG_USERAUTH_REQUEST',
      msgNum: 50,
      sizeBytes: 4 + 4 + 14 + 4 + client_sig_bytes,
      hexPreview: hexPrev(50),
    },
    {
      direction: 'S→C',
      msgType: 'SSH_MSG_USERAUTH_SUCCESS',
      msgNum: 52,
      sizeBytes: 1,
      hexPreview: hexPrev(52),
    },
  ]

  return {
    connection_ok: checks.outcome === 'passed',
    operation_checks: checks,
    // A classical host key leaves authentication open to a quantum attacker.
    quantum_safe: !host.isClassical,
    host_key_algorithm: config.hostKey,
    client_auth_algorithm: config.hostKey,
    kex_algorithm: config.kex,
    host_pubkey_bytes,
    client_pubkey_bytes,
    kex_share_bytes,
    kex_reply_share_bytes,
    host_sig_bytes,
    client_sig_bytes,
    auth_ms: t5 - t0,
    keygen_ms: t1 - t0,
    kex_ms: t2 - t1,
    host_sig_ms: t3 - t2,
    client_sig_ms: t4 - t3,
    pkcs11_host_backed: true,
    pkcs11_client_backed: true,
    token_module: 'softhsmv3 (WASM)',
    wire_packets: checks.outcome === 'passed' ? wire_packets : [],
  }
}

// ── SshEngine ─────────────────────────────────────────────────────────────────

/**
 * Normalise the legacy `'classical' | 'pqc'` mode strings into the structured
 * `SshHandshakeConfig` the engine now consumes internally. Keeps existing
 * callers (tests, embedded learn-module runners) working without churn.
 */
function normaliseConfig(input: SshAlgoMode | SshHandshakeConfig): SshHandshakeConfig {
  if (typeof input === 'string') {
    return input === 'classical'
      ? { kex: 'curve25519-sha256', hostKey: 'ssh-ed25519' }
      : { kex: 'mlkem768x25519-sha256', hostKey: 'ssh-mldsa-65' }
  }
  return input
}

export class SshEngine {
  private binding: SshHsmBinding | null = null

  public bindHsm(binding: SshHsmBinding | null): void {
    this.binding = binding
  }

  public async runHandshake(input: SshAlgoMode | SshHandshakeConfig): Promise<SshHandshakeResult> {
    if (!this.binding) throw new Error('No HSM binding — call bindHsm() first')
    const { module, hSession, onPkcs11 } = this.binding
    const M = onPkcs11 ? createLoggingProxy(module, onPkcs11, 'rust') : module

    const config = normaliseConfig(input)
    const kex = kexAlgInfo(config.kex)

    const executed: SshOperationChecks = {
      outcome: 'error',
      shared_secret_equal: null,
      host_signature_valid: null,
      client_signature_valid: null,
    }
    try {
      if (kex.isClassicalOnly) return await runClassical(M, hSession, config, executed)
      return await runPqc(M, hSession, config, executed)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      const base: SshHandshakeResult = {
        connection_ok: false,
        operation_checks: { ...executed, outcome: 'error' },
        quantum_safe: !kex.isClassicalOnly,
        host_key_algorithm: config.hostKey,
        client_auth_algorithm: config.hostKey,
        kex_algorithm: config.kex,
        host_pubkey_bytes: 0,
        client_pubkey_bytes: 0,
        kex_share_bytes: 0,
        kex_reply_share_bytes: 0,
        host_sig_bytes: 0,
        client_sig_bytes: 0,
        auth_ms: 0,
        keygen_ms: 0,
        kex_ms: 0,
        host_sig_ms: 0,
        client_sig_ms: 0,
        pkcs11_host_backed: false,
        pkcs11_client_backed: false,
        token_module: 'softhsmv3 (WASM)',
        wire_packets: [],
        error: msg,
      }
      return base
    }
  }

  public terminate(): void {
    this.binding = null
  }
}

export const sshEngine = new SshEngine()
