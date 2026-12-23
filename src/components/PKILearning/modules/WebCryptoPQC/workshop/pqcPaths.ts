// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The two ways a web app can run ML-KEM-768 and ML-DSA-65: the runtime's own Web Cryptography
 * API (the Modern Algorithms draft methods) or a JavaScript implementation, and the published
 * test vectors both must match.
 *
 * Native private keys are imported as seeds ("raw-seed"), the only raw private format the draft
 * defines for ML-KEM and ML-DSA, and public keys are read back with getPublicKey. A case passes
 * only when its outcome equals the vector file's expected result byte for byte; a round trip on
 * its own is never counted as a pass.
 */
import {
  DSA_NAME,
  KEM_NAME,
  PROBE_GROUPS,
  SLH_NAME,
  VECTOR_FILES,
  type ProbeGroup,
} from '../data/workshopData'

/** The Modern Algorithms additions to SubtleCrypto, typed loosely: the DOM types predate them. */
type ModernSubtle = SubtleCrypto & {
  getPublicKey?: (key: CryptoKey, usages: string[]) => Promise<CryptoKey>
  decapsulateBits?: (
    alg: AlgorithmIdentifier,
    key: CryptoKey,
    ct: BufferSource
  ) => Promise<ArrayBuffer>
  encapsulateBits?: (
    alg: AlgorithmIdentifier,
    key: CryptoKey
  ) => Promise<{ ciphertext: ArrayBuffer; sharedKey: ArrayBuffer }>
}
type SubtleWithSupports = { supports?: (op: string, alg: AlgorithmIdentifier) => boolean }

/** The draft's new raw formats; typed as 'raw' so the DOM's non-JWK overloads accept them. */
const RAW_SEED = 'raw-seed' as 'raw'
const RAW_PUBLIC = 'raw-public' as 'raw'

const subtle = (): ModernSubtle | undefined => globalThis.crypto?.subtle as ModernSubtle | undefined
const asBuf = (u: Uint8Array): ArrayBuffer =>
  u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer

export const hexToBytes = (h: string): Uint8Array => {
  const out = new Uint8Array(h.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.slice(2 * i, 2 * i + 2), 16)
  return out
}
export const sameBytes = (a: Uint8Array, b: Uint8Array): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i])

/* ------------------------------------------------------------------ runtime check */

export type Support = 'yes' | 'no' | 'unknown'
export interface ProbeResult {
  name: string
  support: Support
  how: 'supports()' | 'generateKey'
}

/**
 * Asks the runtime whether it offers each algorithm: SubtleCrypto.supports() where the runtime
 * has it, otherwise an attempt to generate a key. A NotSupportedError means no. For a KEM, a
 * TypeError also means no: a runtime without the draft rejects the unknown key usage
 * "decapsulateBits" before it looks at the algorithm name.
 */
export async function probeGroup(group: ProbeGroup): Promise<ProbeResult[]> {
  const s = subtle()
  const supports = (globalThis as { SubtleCrypto?: SubtleWithSupports }).SubtleCrypto?.supports
  const out: ProbeResult[] = []
  for (const name of group.names) {
    if (!s) {
      out.push({ name, support: 'no', how: 'generateKey' })
      continue
    }
    if (typeof supports === 'function') {
      let ok: Support = 'unknown'
      try {
        ok = supports.call(globalThis.SubtleCrypto, 'generateKey', { name }) ? 'yes' : 'no'
      } catch {
        ok = 'unknown'
      }
      out.push({ name, support: ok, how: 'supports()' })
      continue
    }
    const isKem = group.id.endsWith('kem')
    try {
      const usages = isKem ? ['decapsulateBits'] : ['sign']
      await s.generateKey({ name } as AlgorithmIdentifier, false, usages as KeyUsage[])
      out.push({ name, support: 'yes', how: 'generateKey' })
    } catch (e) {
      const err = e as { name?: string }
      out.push({
        name,
        support:
          err?.name === 'NotSupportedError' || (isKem && err?.name === 'TypeError')
            ? 'no'
            : 'unknown',
        how: 'generateKey',
      })
    }
  }
  return out
}

export const PROBES = PROBE_GROUPS

/* ------------------------------------------------------------------ the two paths */

export interface KemKeys {
  publicKey: Uint8Array
  decapsulate: (ciphertext: Uint8Array) => Promise<Uint8Array>
}
export interface DsaKeys {
  publicKey: Uint8Array
  sign: (message: Uint8Array) => Promise<Uint8Array>
}
export interface PqcPath {
  id: 'native' | 'fallback'
  label: string
  kemFromSeed: (seed: Uint8Array) => Promise<KemKeys>
  kemEncapsulate: (
    publicKey: Uint8Array
  ) => Promise<{ ciphertext: Uint8Array; sharedKey: Uint8Array }>
  dsaFromSeed: (seed: Uint8Array) => Promise<DsaKeys>
  /** Verifies under a DER SubjectPublicKeyInfo key; false for a key or signature it rejects. */
  dsaVerifySpki: (
    spki: Uint8Array,
    message: Uint8Array,
    signature: Uint8Array,
    context: Uint8Array
  ) => Promise<boolean>
  dsaVerifyRaw: (
    publicKey: Uint8Array,
    message: Uint8Array,
    signature: Uint8Array
  ) => Promise<boolean>
  /** SLH-DSA-SHAKE-128f, where this path offers it (FIPS 205 key formats). */
  slh?: SlhOps
}

export interface SlhOps {
  /** Key pair from SK.seed || SK.prf || PK.seed (48 bytes). */
  fromSeed: (seed: Uint8Array) => Promise<{ publicKey: Uint8Array; secretKey: Uint8Array }>
  /** Deterministic signing: the randomiser is PK.seed, as FIPS 205 defines for that variant. */
  signDeterministic: (
    secretKey: Uint8Array,
    message: Uint8Array,
    context: Uint8Array
  ) => Promise<Uint8Array>
  verify: (
    publicKey: Uint8Array,
    message: Uint8Array,
    signature: Uint8Array,
    context: Uint8Array
  ) => Promise<boolean>
}

/** Whether this runtime has the native methods both algorithms of the step need. */
export async function nativeAvailable(): Promise<boolean> {
  const s = subtle()
  if (!s || typeof s.decapsulateBits !== 'function' || typeof s.getPublicKey !== 'function')
    return false
  const [kem] = await probeGroup({ ...PROBE_GROUPS[0], names: [KEM_NAME] } as unknown as ProbeGroup)
  const [dsa] = await probeGroup({ ...PROBE_GROUPS[2], names: [DSA_NAME] } as unknown as ProbeGroup)
  return kem.support === 'yes' && dsa.support === 'yes'
}

export const nativePath: PqcPath = {
  id: 'native',
  label: 'Native Web Cryptography API',
  async kemFromSeed(seed) {
    const s = subtle()!
    const sk = await s.importKey(RAW_SEED, asBuf(seed), { name: KEM_NAME }, true, [
      'decapsulateBits',
    ] as unknown as KeyUsage[])
    const pk = await s.getPublicKey!(sk, ['encapsulateBits'])
    const publicKey = new Uint8Array(await s.exportKey(RAW_PUBLIC, pk))
    return {
      publicKey,
      decapsulate: async (c) =>
        new Uint8Array(await s.decapsulateBits!({ name: KEM_NAME }, sk, asBuf(c))),
    }
  },
  async kemEncapsulate(publicKey) {
    const s = subtle()!
    const pk = await s.importKey(RAW_PUBLIC, asBuf(publicKey), { name: KEM_NAME }, true, [
      'encapsulateBits',
    ] as unknown as KeyUsage[])
    const r = await s.encapsulateBits!({ name: KEM_NAME }, pk)
    return { ciphertext: new Uint8Array(r.ciphertext), sharedKey: new Uint8Array(r.sharedKey) }
  },
  async dsaFromSeed(seed) {
    const s = subtle()!
    const sk = await s.importKey(RAW_SEED, asBuf(seed), { name: DSA_NAME }, true, ['sign'])
    const pk = await s.getPublicKey!(sk, ['verify'])
    const publicKey = new Uint8Array(await s.exportKey(RAW_PUBLIC, pk))
    return {
      publicKey,
      sign: async (m) => new Uint8Array(await s.sign({ name: DSA_NAME }, sk, asBuf(m))),
    }
  },
  async dsaVerifySpki(spki, message, signature, context) {
    const s = subtle()!
    try {
      const k = await s.importKey('spki', asBuf(spki), { name: DSA_NAME }, false, ['verify'])
      return await s.verify(
        { name: DSA_NAME, context: asBuf(context) } as AlgorithmIdentifier,
        k,
        asBuf(signature),
        asBuf(message)
      )
    } catch {
      return false
    }
  },
  async dsaVerifyRaw(publicKey, message, signature) {
    const s = subtle()!
    try {
      const k = await s.importKey(RAW_PUBLIC, asBuf(publicKey), { name: DSA_NAME }, false, [
        'verify',
      ])
      return await s.verify({ name: DSA_NAME }, k, asBuf(signature), asBuf(message))
    } catch {
      return false
    }
  },
}

/** The DER prefix of an ML-DSA-65 SubjectPublicKeyInfo (RFC 9881 OID 2.16.840.1.101.3.4.3.18). */
const MLDSA65_SPKI_PREFIX = hexToBytes('308207b2300b0609608648016503040312038207a100')
const MLDSA65_PUBLIC_KEY_BYTES = 1952

/** Reads the raw key out of an ML-DSA-65 SPKI; null when the DER is not exactly that shape. */
export function rawFromSpki(spki: Uint8Array): Uint8Array | null {
  if (spki.length !== MLDSA65_SPKI_PREFIX.length + MLDSA65_PUBLIC_KEY_BYTES) return null
  if (!sameBytes(spki.slice(0, MLDSA65_SPKI_PREFIX.length), MLDSA65_SPKI_PREFIX)) return null
  return spki.slice(MLDSA65_SPKI_PREFIX.length)
}

/**
 * The JavaScript fallback, loaded only when it is needed: @webpqc, pinned exactly, with its own
 * use of native Web Crypto switched off so that this path is always the JavaScript code. Its
 * private keys are the same seeds the native path imports as "raw-seed".
 */
const JS_ONLY = { useWebCrypto: false } as const
const webpqcKem = () => import('@webpqc/mlkem')
const webpqcDsa = () => import('@webpqc/mldsa')
const webpqcSlh = () => import('@webpqc/slhdsa')
/** SLH-DSA-SHAKE-128f: n = 16 bytes. */
const SLH_N = 16

export const fallbackPath: PqcPath = {
  id: 'fallback',
  label: 'JavaScript fallback (@webpqc)',
  async kemFromSeed(seed) {
    const kem = await webpqcKem()
    const [publicKey] = await kem.deriveMlKem768KeyPair(seed)
    const d = await kem.createMlKem768Decapsulator(seed, JS_ONLY)
    return { publicKey, decapsulate: (c) => d.decap(c) }
  },
  async kemEncapsulate(publicKey) {
    const kem = await webpqcKem()
    const [ciphertext, sharedKey] = await (
      await kem.createMlKem768Encapsulator(publicKey, JS_ONLY)
    ).encap()
    return { ciphertext, sharedKey }
  },
  async dsaFromSeed(seed) {
    const dsa = await webpqcDsa()
    const [publicKey] = await dsa.deriveMlDsa65KeyPair(seed)
    const signer = await dsa.createMlDsa65Signer(seed, JS_ONLY)
    return { publicKey, sign: (m) => signer.sign(m) }
  },
  async dsaVerifySpki(spki, message, signature, context) {
    const raw = rawFromSpki(spki)
    if (!raw) return false
    try {
      const dsa = await webpqcDsa()
      return await (
        await dsa.createMlDsa65Verifier(raw, JS_ONLY)
      ).verify(signature, message, { context })
    } catch {
      return false
    }
  },
  async dsaVerifyRaw(publicKey, message, signature) {
    try {
      const dsa = await webpqcDsa()
      return await (await dsa.createMlDsa65Verifier(publicKey, JS_ONLY)).verify(signature, message)
    } catch {
      return false
    }
  },
  slh: {
    async fromSeed(seed) {
      const [publicKey, secretKey] = await (await webpqcSlh()).deriveSlhDsaShake128fKeyPair(seed)
      return { publicKey, secretKey }
    },
    async signDeterministic(secretKey, message, context) {
      const signer = await (await webpqcSlh()).createSlhDsaShake128fSigner(secretKey, JS_ONLY)
      // FIPS 205 secret key: SK.seed || SK.prf || PK.seed || PK.root
      const pkSeed = secretKey.slice(2 * SLH_N, 3 * SLH_N)
      return signer.sign(message, { context, seed: pkSeed })
    },
    async verify(publicKey, message, signature, context) {
      try {
        const v = await (await webpqcSlh()).createSlhDsaShake128fVerifier(publicKey, JS_ONLY)
        return await v.verify(signature, message, { context })
      } catch {
        return false
      }
    },
  },
}

/* ------------------------------------------------------------------ the vectors */

export interface VectorTally {
  file: string
  label: string
  passed: number
  failed: number
  /** The first few case ids that failed, for the reader to look up */
  failedIds: string[]
}

type Json = Record<string, unknown>
interface Group {
  parameterSet?: string
  preHash?: string
  publicKeyDer?: string
  tests: Json[]
}
interface VectorFile {
  testGroups: Group[]
}

/** Loads a vector file from the Hub's own copy (bundled with the page; no network). */
export type VectorLoader = (file: string) => Promise<VectorFile>
export const bundledVectors: VectorLoader = async (file) => {
  // Only the files in VECTOR_FILES, so the page bundles no other vector file.
  const all = import.meta.glob(
    [
      '/src/data/acvp/mlkem_keygen_test.json',
      '/src/data/acvp/wycheproof_mlkem_768_test.json',
      '/src/data/acvp/mldsa_keygen_test.json',
      '/src/data/acvp/wycheproof_mldsa_65_verify_test.json',
      '/src/data/acvp/slhdsa_keygen_test.json',
      '/src/data/acvp/slhdsa_siggen_det_test.json',
      '/src/data/acvp/slhdsa_sigver_shake_test.json',
    ],
    { import: 'default' }
  )
  const load = all[`/src/data/acvp/${file}`]
  if (!load) throw new Error(`Vector file ${file} is not bundled.`)
  return (await load()) as VectorFile
}

const tally = (file: string, label: string): VectorTally => ({
  file,
  label,
  passed: 0,
  failed: 0,
  failedIds: [],
})
const record = (t: VectorTally, ok: boolean, id: unknown) => {
  if (ok) t.passed++
  else {
    t.failed++
    if (t.failedIds.length < 5) t.failedIds.push(String(id))
  }
}

/** Runs every vector of the bundled vector files through one path. */
export async function runVectors(
  path: PqcPath,
  load: VectorLoader = bundledVectors
): Promise<VectorTally[]> {
  const out: VectorTally[] = []

  // ML-KEM-768 key generation: seed d||z gives the expected encapsulation key.
  const kg = tally(VECTOR_FILES.kemKeygen, 'ML-KEM-768 key generation (NIST ACVP)')
  for (const g of (await load(VECTOR_FILES.kemKeygen)).testGroups.filter(
    (x) => x.parameterSet === KEM_NAME
  ))
    for (const t of g.tests) {
      const seed = new Uint8Array([...hexToBytes(t.d as string), ...hexToBytes(t.z as string)])
      let ok = false
      try {
        ok = sameBytes((await path.kemFromSeed(seed)).publicKey, hexToBytes(t.ek as string))
      } catch {
        ok = false
      }
      record(kg, ok, t.tcId)
    }
  out.push(kg)

  // ML-KEM-768 decapsulation, including Wycheproof's invalid and edge cases.
  const kd = tally(VECTOR_FILES.kemDecaps, 'ML-KEM-768 decapsulation (Wycheproof)')
  for (const g of (await load(VECTOR_FILES.kemDecaps)).testGroups)
    for (const t of g.tests) {
      const valid = t.result === 'valid'
      let ok: boolean
      try {
        const keys = await path.kemFromSeed(hexToBytes(t.seed as string))
        const ekOk = !t.ek || sameBytes(keys.publicKey, hexToBytes(t.ek as string))
        const k = await keys.decapsulate(hexToBytes(t.c as string))
        const kOk = typeof t.K === 'string' && sameBytes(k, hexToBytes(t.K))
        ok = valid ? ekOk && kOk : !(ekOk && kOk)
      } catch {
        ok = !valid
      }
      record(kd, ok, t.tcId)
    }
  out.push(kd)

  // ML-DSA-65 key generation: the seed gives the expected public key.
  const sg = tally(VECTOR_FILES.dsaKeygen, 'ML-DSA-65 key generation (NIST ACVP)')
  for (const g of (await load(VECTOR_FILES.dsaKeygen)).testGroups.filter(
    (x) => x.parameterSet === DSA_NAME
  ))
    for (const t of g.tests) {
      let ok = false
      try {
        ok = sameBytes(
          (await path.dsaFromSeed(hexToBytes(t.seed as string))).publicKey,
          hexToBytes(t.pk as string)
        )
      } catch {
        ok = false
      }
      record(sg, ok, t.tcId)
    }
  out.push(sg)

  // ML-DSA-65 verification: every expected-valid case verifies and every expected-invalid one fails.
  const sv = tally(VECTOR_FILES.dsaVerify, 'ML-DSA-65 verification (Wycheproof)')
  for (const g of (await load(VECTOR_FILES.dsaVerify)).testGroups) {
    const spki = hexToBytes(g.publicKeyDer ?? '')
    for (const t of g.tests) {
      const ctx = typeof t.ctx === 'string' ? hexToBytes(t.ctx) : new Uint8Array()
      const v = await path.dsaVerifySpki(
        spki,
        hexToBytes(t.msg as string),
        hexToBytes(t.sig as string),
        ctx
      )
      record(sv, v === (t.result === 'valid'), t.tcId)
    }
  }
  out.push(sv)

  if (path.slh) out.push(...(await runSlhVectors(path.slh, load)))
  return out
}

/** The bundled NIST ACVP cases for SLH-DSA-SHAKE-128f with the pure (non-prehash) interface. */
async function runSlhVectors(slh: SlhOps, load: VectorLoader): Promise<VectorTally[]> {
  const hex = (v: unknown) => hexToBytes(typeof v === 'string' ? v : '')
  const pick = async (file: string) =>
    (await load(file)).testGroups.filter(
      (g) => g.parameterSet === SLH_NAME && (g.preHash ?? 'pure') === 'pure'
    )

  const kg = tally(VECTOR_FILES.slhKeygen, `${SLH_NAME} key generation (NIST ACVP)`)
  for (const g of await pick(VECTOR_FILES.slhKeygen))
    for (const t of g.tests) {
      let ok = false
      try {
        const k = await slh.fromSeed(hex(`${t.skSeed}${t.skPrf}${t.pkSeed}`))
        ok = sameBytes(k.publicKey, hex(t.pk)) && sameBytes(k.secretKey, hex(t.sk))
      } catch {
        ok = false
      }
      record(kg, ok, t.tcId)
    }

  const sg = tally(VECTOR_FILES.slhSigGen, `${SLH_NAME} deterministic signing (NIST ACVP)`)
  for (const g of await pick(VECTOR_FILES.slhSigGen))
    for (const t of g.tests) {
      let ok = false
      try {
        const sig = await slh.signDeterministic(hex(t.sk), hex(t.message), hex(t.context))
        ok = sameBytes(sig, hex(t.signature))
      } catch {
        ok = false
      }
      record(sg, ok, t.tcId)
    }

  const sv = tally(VECTOR_FILES.slhSigVer, `${SLH_NAME} verification (NIST ACVP)`)
  for (const g of await pick(VECTOR_FILES.slhSigVer))
    for (const t of g.tests) {
      const v = await slh.verify(hex(t.pk), hex(t.message), hex(t.signature), hex(t.context))
      record(sv, v === t.testPassed, t.tcId)
    }
  return [kg, sg, sv]
}
