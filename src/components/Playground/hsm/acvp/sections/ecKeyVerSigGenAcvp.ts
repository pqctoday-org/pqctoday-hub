// SPDX-License-Identifier: AGPL-3.0-only
//
// ECDSA / EdDSA key validation and signature generation from NIST ACVP-Server
// reference samples (gap-closure plan 2026-09-25, P5 item 2 — WS-E remainder),
// per engine:
//
//  - KeyVer (ECDSA-KeyVer-FIPS186-5 P-256/384/521, EDDSA-KeyVer-1.0): PKCS#11
//    has no key-validation call, so the key is USED — the upstream d signs a
//    fixed message (CKM_ECDSA_SHA256 / CKM_EDDSA) and the imported public point
//    verifies it. A NIST-valid key must give CKR_OK. A NIST-invalid point must
//    be refused at C_CreateObject, C_VerifyInit or C_Verify with a code other
//    than CKR_SIGNATURE_INVALID / CKR_SIGNATURE_LEN_RANGE (a signature error
//    means the point was never validated).
//  - ECDSA SigGen (ECDSA-SigGen-FIPS186-5, P-256/384/521 × eight hashes), three
//    rows per case: (1) NIST byte-match — C_Sign(CKM_ECDSA, pParameter = NIST's
//    k left-padded to the order length) over the digest must return exactly
//    NIST's r || s. k is an optional test input this HSM accepts outside the
//    PKCS#11 standard (standard CKM_ECDSA takes no parameter and draws its own
//    nonce); the row is labelled so; (2) CKM_ECDSA_<hash> with the engine's
//    own nonce, verified back by the same engine (functional round-trip); (3)
//    that signature verified by @noble/curves (independent oracle).
//  - EdDSA SigGen (EDDSA-SigGen-1.0): EdDSA is deterministic — C_Sign with the
//    NIST d (and CK_EDDSA_PARAMS phFlag / context) must byte-match NIST.
import { hexToBytes } from '@/utils/dataInputUtils'
import { hsm_generateECKeyPair, rvName } from '@/wasm/softhsm'
import type { SoftHSMModule } from '@/wasm/softhsm'
import {
  CKA_CLASS,
  CKA_KEY_TYPE,
  CKA_TOKEN,
  CKA_PRIVATE,
  CKA_SENSITIVE,
  CKA_SIGN,
  CKA_VALUE,
} from '@/wasm/softhsm/constants'
import {
  destroy,
  srcOf,
  srcTag,
  unsupportedReason,
  CKR_OK,
  CKR_SIGNATURE_INVALID,
  TEST_INPUT_LABEL,
  type AcvpCaseMeta,
  type Provenance,
} from './mldsaAcvp'
import { createObjectRv, sha256Tag } from './pkcs11Raw'
import {
  WSE_CK,
  WSE_MECH,
  hexUp,
  pBytes,
  pEddsa,
  rawMech,
  runRow,
  signRaw,
  skipRow,
  verifyRaw,
  type ClassicalSectionCtx,
  type RowOutcome,
} from './classicalRaw'
import { CURVE_BYTES, CURVE_OID, importPublicRv } from './ecSigVerAcvp'

const CKR_SIGNATURE_LEN_RANGE = 0xc1

/** ACVP hashAlg → CKM_ECDSA_<hash> (PKCS#11 v3.2 §6.3.13). */
export const ECDSA_SIGGEN_MECH: Readonly<Record<string, keyof typeof WSE_MECH>> = {
  'SHA2-224': 'CKM_ECDSA_SHA224',
  'SHA2-256': 'CKM_ECDSA_SHA256',
  'SHA2-384': 'CKM_ECDSA_SHA384',
  'SHA2-512': 'CKM_ECDSA_SHA512',
  'SHA3-224': 'CKM_ECDSA_SHA3_224',
  'SHA3-256': 'CKM_ECDSA_SHA3_256',
  'SHA3-384': 'CKM_ECDSA_SHA3_384',
  'SHA3-512': 'CKM_ECDSA_SHA3_512',
}

/** The oracle identity every ECDSA oracle row names. */
export const ECDSA_ORACLE =
  '@noble/curves 2.x p256/p384/p521 ECDSA verify over a @noble/hashes digest (FIPS 186-5 §6.4.2)'

/** Fixed message the KeyVer rows sign (ASCII "PQC Today KeyVer"). */
const KEYVER_MSG = new TextEncoder().encode('PQC Today KeyVer')

const leftPad = (hex: string, n: number): string => hex.padStart(2 * n, '0').slice(-2 * n)

function importEcPrivate(
  M: SoftHSMModule,
  h: number,
  keyType: number,
  oid: number[],
  d: Uint8Array
): { rv: number; handle: number } {
  return createObjectRv(
    M,
    h,
    [
      { type: CKA_CLASS, ulongVal: WSE_CK.CKO_PRIVATE_KEY },
      { type: CKA_KEY_TYPE, ulongVal: keyType },
      { type: CKA_TOKEN, boolVal: false },
      { type: CKA_PRIVATE, boolVal: true },
      { type: CKA_SENSITIVE, boolVal: true },
      { type: CKA_SIGN, boolVal: true },
    ],
    [
      { type: WSE_CK.CKA_EC_PARAMS, bytes: new Uint8Array(oid) },
      { type: CKA_VALUE, bytes: d },
    ]
  )
}

/** Ed25519 pure with an empty context takes no parameter (§6.3.15); every other scheme uses CK_EDDSA_PARAMS. */
const eddsaMech = (M: SoftHSMModule, curve: string, preHash: boolean, context: Uint8Array) =>
  rawMech(
    M,
    WSE_MECH.CKM_EDDSA,
    curve === 'ED-25519' && !preHash && context.length === 0 ? null : pEddsa(M, preHash, context)
  )

/** KeyVer verdict from the import / sign / verify observations. */
function keyVerOutcome(
  valid: boolean,
  reason: string,
  imp: { rv: number },
  sign: { rv: number; step: string; out: Uint8Array | null } | null,
  ver: { initRv: number; rv: number } | null
): RowOutcome {
  if (imp.rv !== CKR_OK) {
    const o = `C_CreateObject → ${rvName(imp.rv)}`
    return valid
      ? { ok: false, observed: o, details: `${o} — REFUSED a public key NIST marks valid` }
      : { ok: true, observed: o, details: `${o} (invalid point refused at import: ${reason})` }
  }
  if (!sign?.out) {
    const o = `${sign?.step ?? 'C_Sign'} → ${rvName(sign?.rv ?? 0)}`
    return { ok: false, observed: o, details: `${o} — could not sign with the NIST d` }
  }
  const at = ver!.initRv !== CKR_OK ? 'C_VerifyInit' : 'C_Verify'
  const rv = ver!.initRv !== CKR_OK ? ver!.initRv : ver!.rv
  const o = `${at} → ${rvName(rv)}`
  if (valid)
    return rv === CKR_OK
      ? { ok: true, observed: o, details: `${o} (NIST-valid key usable: signature by d verifies)` }
      : {
          ok: false,
          observed: o,
          details: `${o} — a NIST-valid key did not verify its own signature`,
        }
  const sigErr = rv === CKR_OK || rv === CKR_SIGNATURE_INVALID || rv === CKR_SIGNATURE_LEN_RANGE
  return sigErr
    ? {
        ok: false,
        observed: o,
        details: `${o} — the invalid point (${reason}) was ACCEPTED and used; no public-key validation (FIPS 186-5 / SP 800-56A partial validation)`,
      }
    : {
        ok: true,
        observed: o,
        details: `${o} (invalid point refused when used: ${reason})${at === 'C_Verify' ? ' — note: C_Verify (§5.15.2) does not list this code' : ''}`,
      }
}

interface EcKeyVerCase {
  tcId: number
  testPassed: boolean
  reason: string
  d: string
  qx?: string
  qy?: string
  q?: string
}
interface KeyVerGroup {
  tgId: number
  curve: string
  tests: EcKeyVerCase[]
}

export async function runEcKeyVerAcvpSection(ctx: ClassicalSectionCtx): Promise<void> {
  const { M, hSession: h, eName, mechs } = ctx
  const [ecMod, edMod] = await Promise.all([
    import('@/data/acvp/ecdsa_keyver_acvp_test.json'),
    import('@/data/acvp/eddsa_keyver_acvp_test.json'),
  ])
  for (const [f, family] of [
    [ecMod.default, 'ECDSA'],
    [edMod.default, 'EdDSA'],
  ] as const) {
    const file = f as unknown as { _provenance: Provenance; testGroups: KeyVerGroup[] }
    const P = file._provenance
    const mechType = family === 'ECDSA' ? WSE_MECH.CKM_ECDSA_SHA256 : WSE_MECH.CKM_EDDSA
    const why = unsupportedReason(
      mechs,
      mechType,
      family === 'ECDSA' ? 'CKM_ECDSA_SHA256' : 'CKM_EDDSA'
    )
    for (const g of file.testGroups) {
      for (const t of g.tests) {
        const id = `${family.toLowerCase()}-keyver-nist-${g.curve}-tg${g.tgId}-tc${t.tcId}-${eName}`
        const algorithm = `${family} ${g.curve} (${eName})`
        const testCase = `KeyVer · NIST ${family} keyVer tg${g.tgId}/tc${t.tcId} · ${g.curve} · ${t.reason === 'none' ? 'valid point' : t.reason} · expect ${t.testPassed ? 'key usable (sign with d, verify → CKR_OK)' : 'point refused with a key error'}`
        const meta: AcvpCaseMeta = {
          origin: 'nist-acvp-server',
          upstreamOperation: 'keyVer',
          localOperation: 'sigVer',
          parameterSet: g.curve,
          parameters: { curve: g.curve },
          expected: t.testPassed ? 'accepted' : 'rejected',
          expectedReason: t.reason,
          tgId: g.tgId,
          tcId: t.tcId,
          source: srcOf(P),
        }
        if (why) {
          await skipRow(ctx, { id, algorithm, testCase, meta, why })
          continue
        }
        await runRow(ctx, {
          id,
          algorithm,
          testCase,
          meta,
          source: srcTag(P),
          exec: () => {
            const ec = family === 'ECDSA'
            const n = CURVE_BYTES[g.curve] ?? 0
            const point = ec
              ? hexToBytes('04' + leftPad(t.qx!, n) + leftPad(t.qy!, n))
              : hexToBytes(t.q!)
            const keyType = ec ? WSE_CK.CKK_EC : WSE_CK.CKK_EC_EDWARDS
            const oid = CURVE_OID[g.curve]
            const pub = importPublicRv(M, h, keyType, oid, point)
            const priv = importEcPrivate(M, h, keyType, oid, hexToBytes(ec ? leftPad(t.d, n) : t.d))
            const m = ec ? rawMech(M, mechType) : eddsaMech(M, g.curve, false, new Uint8Array())
            try {
              if (pub.rv !== CKR_OK) return keyVerOutcome(t.testPassed, t.reason, pub, null, null)
              const s =
                priv.rv === CKR_OK
                  ? signRaw(M, h, m, priv.handle, KEYVER_MSG)
                  : { rv: priv.rv, step: 'C_CreateObject(d)', out: null }
              const v = s.out ? verifyRaw(M, h, m, pub.handle, KEYVER_MSG, s.out) : null
              return keyVerOutcome(t.testPassed, t.reason, pub, s, v)
            } finally {
              m.free()
              destroy(M, h, pub.handle)
              destroy(M, h, priv.handle)
            }
          },
        })
      }
    }
  }
}

interface EcdsaSigGenGroup {
  tgId: number
  curve: string
  hashAlg: string
  d: string
  qx: string
  qy: string
  tests: { tcId: number; message: string; k: string; r: string; s: string }[]
}

/** noble digest + curve for the oracle rows (loaded lazily, inside the section). */
async function ecdsaOracle() {
  const [{ p256, p384, p521 }, sha2, sha3] = await Promise.all([
    import('@noble/curves/nist.js'),
    import('@noble/hashes/sha2.js'),
    import('@noble/hashes/sha3.js'),
  ])
  const curves: Record<string, typeof p256> = { 'P-256': p256, 'P-384': p384, 'P-521': p521 }
  const hashes: Record<string, (m: Uint8Array) => Uint8Array> = {
    'SHA2-224': sha2.sha224,
    'SHA2-256': sha2.sha256,
    'SHA2-384': sha2.sha384,
    'SHA2-512': sha2.sha512,
    'SHA3-224': sha3.sha3_224,
    'SHA3-256': sha3.sha3_256,
    'SHA3-384': sha3.sha3_384,
    'SHA3-512': sha3.sha3_512,
  }
  const digest = (hashAlg: string, msg: Uint8Array): Uint8Array => {
    const hf = hashes[hashAlg] // eslint-disable-line security/detect-object-injection
    if (!hf) throw new Error(`no digest for ${hashAlg}`)
    return hf(msg)
  }
  const verify = (
    curve: string,
    hashAlg: string,
    sig: Uint8Array,
    msg: Uint8Array,
    pub: Uint8Array
  ) => {
    const c = curves[curve] // eslint-disable-line security/detect-object-injection
    if (!c) throw new Error(`no oracle for ${curve}/${hashAlg}`)
    return c.verify(sig, digest(hashAlg, msg), pub, {
      prehash: false,
      lowS: false,
      format: 'compact',
    })
  }
  return { verify, digest }
}

export async function runEcdsaSigGenAcvpSection(ctx: ClassicalSectionCtx): Promise<void> {
  const { M, hSession: h, eName, mechs } = ctx
  const f = (await import('@/data/acvp/ecdsa_siggen_acvp_test.json')).default as unknown as {
    _provenance: Provenance
    testGroups: EcdsaSigGenGroup[]
  }
  const P = f._provenance
  const { verify: verifyOracle, digest } = await ecdsaOracle()
  const kMech = WSE_MECH.CKM_ECDSA
  const kWhy = unsupportedReason(mechs, kMech, 'CKM_ECDSA')
  for (const g of f.testGroups) {
    const mechName = ECDSA_SIGGEN_MECH[g.hashAlg]
    const mech = mechName ? WSE_MECH[mechName] : undefined // eslint-disable-line security/detect-object-injection
    const why = unsupportedReason(mechs, mech, mechName ?? `ECDSA/${g.hashAlg}`)
    const n = CURVE_BYTES[g.curve] ?? 0
    const pubPoint = hexToBytes('04' + leftPad(g.qx, n) + leftPad(g.qy, n))
    for (const t of g.tests) {
      const base = `ecdsa-siggen-${g.curve}-${g.hashAlg.toLowerCase()}-tg${g.tgId}-tc${t.tcId}`
      const algorithm = `ECDSA ${g.curve} ${g.hashAlg} (${eName})`
      const msg = hexToBytes(t.message)
      const meta: AcvpCaseMeta = {
        origin: 'nist-acvp-server',
        upstreamOperation: 'sigGen',
        localOperation: 'sigGen-verify-back',
        parameterSet: g.curve,
        hashAlg: g.hashAlg,
        messageBytes: msg.length,
        parameters: { curve: g.curve, hashAlg: g.hashAlg },
        expected: 'valid',
        tgId: g.tgId,
        tcId: t.tcId,
        source: srcOf(P),
      }
      const tcBase = `SigGen verify-back · NIST ECDSA sigGen tg${g.tgId}/tc${t.tcId} key + message · ${g.curve} · ${g.hashAlg} · msg ${msg.length} B`
      // (1) NIST byte-match with NIST's own k. NIST sometimes drops a leading
      // zero byte (P-521 k of 65 bytes), so k, r and s are left-padded to n.
      const want = (leftPad(t.r, n) + leftPad(t.s, n)).toUpperCase()
      const katMeta: AcvpCaseMeta = {
        ...meta,
        localOperation: 'sigGen-explicit-k',
        expected: 'byte-match',
        testInput: 'k',
      }
      const katCase = `SigGen · NIST ECDSA sigGen tg${g.tgId}/tc${t.tcId} · ${g.curve} · ${g.hashAlg} · msg ${msg.length} B · C_Sign(CKM_ECDSA, NIST k) over the ${g.hashAlg} digest · expect NIST r || s byte-match · ${TEST_INPUT_LABEL}`
      if (kWhy) {
        await skipRow(ctx, {
          id: `${base}-kat-${eName}`,
          algorithm,
          testCase: katCase,
          meta: katMeta,
          why: kWhy,
        })
      } else {
        await runRow(ctx, {
          id: `${base}-kat-${eName}`,
          algorithm,
          testCase: katCase,
          meta: katMeta,
          source: srcTag(P),
          exec: (compare) => {
            const priv = importEcPrivate(
              M,
              h,
              WSE_CK.CKK_EC,
              CURVE_OID[g.curve],
              hexToBytes(leftPad(g.d, n))
            )
            const m = rawMech(M, kMech, pBytes(M, hexToBytes(leftPad(t.k, n))))
            try {
              if (priv.rv !== CKR_OK) {
                const o = `C_CreateObject → ${rvName(priv.rv)}`
                return { ok: false, observed: o, details: o }
              }
              const out = signRaw(M, h, m, priv.handle, digest(g.hashAlg, msg))
              if (!out.out) {
                const o = `${out.step} → ${rvName(out.rv)}`
                return { ok: false, observed: o, details: o }
              }
              const got = hexUp(out.out)
              return compare(out.out, want, 'signature r || s')
                ? {
                    ok: true,
                    observed: 'r || s byte-equal',
                    details: `r || s [${out.out.length} B] byte-equal to NIST's (${sha256Tag(out.out)}) · ${TEST_INPUT_LABEL}: NIST's k as the CKM_ECDSA parameter`,
                  }
                : {
                    ok: false,
                    observed: `r || s ${got}`,
                    details: `mismatch: got ${got}, NIST ${want}`,
                  }
            } finally {
              m.free()
              destroy(M, h, priv.handle)
            }
          },
        })
      }
      if (why) {
        for (const kind of ['rt', 'oracle'])
          await skipRow(ctx, {
            id: `${base}-${kind}-${eName}`,
            algorithm,
            testCase: tcBase,
            meta,
            why,
          })
        continue
      }
      // One signature, two rows: the engine's own verification and the oracle's.
      let sig: Uint8Array | null = null
      let signObs = ''
      await runRow(ctx, {
        id: `${base}-rt-${eName}`,
        algorithm,
        testCase: `${tcBase} · C_Sign then C_Verify with the NIST public key (round-trip: CKM_ECDSA_<hash> draws its own nonce, so this row cannot byte-match; the -kat row does)`,
        meta,
        source: srcTag(P),
        exec: () => {
          const priv = importEcPrivate(
            M,
            h,
            WSE_CK.CKK_EC,
            CURVE_OID[g.curve],
            hexToBytes(leftPad(g.d, n))
          )
          const pub = importPublicRv(M, h, WSE_CK.CKK_EC, CURVE_OID[g.curve], pubPoint)
          const m = rawMech(M, mech!)
          try {
            if (priv.rv !== CKR_OK || pub.rv !== CKR_OK) {
              signObs = `C_CreateObject → ${rvName(priv.rv !== CKR_OK ? priv.rv : pub.rv)}`
              return { ok: false, observed: signObs, details: signObs }
            }
            const s = signRaw(M, h, m, priv.handle, msg)
            if (!s.out) {
              signObs = `${s.step} → ${rvName(s.rv)}`
              return { ok: false, observed: signObs, details: signObs }
            }
            sig = s.out
            const v = verifyRaw(M, h, m, pub.handle, msg, s.out)
            const rv = v.initRv !== CKR_OK ? v.initRv : v.rv
            const o = `C_Verify → ${rvName(rv)}`
            return {
              ok: rv === CKR_OK && s.out.length === 2 * n,
              observed: o,
              details: `${o}; sig ${s.out.length} B (${sha256Tag(s.out)}) · functional round-trip: no external expected value`,
            }
          } finally {
            m.free()
            destroy(M, h, priv.handle)
            destroy(M, h, pub.handle)
          }
        },
      })
      await runRow(ctx, {
        id: `${base}-oracle-${eName}`,
        algorithm,
        testCase: `${tcBase} · the engine signature verified by an independent implementation`,
        meta,
        source: srcTag(P),
        exec: () => {
          if (!sig) {
            const o = `no signature to check (${signObs})`
            return { ok: false, observed: o, details: o }
          }
          const ok = verifyOracle(g.curve, g.hashAlg, sig, msg, pubPoint)
          const o = `${ECDSA_ORACLE} → ${ok ? 'valid' : 'INVALID'}`
          return {
            ok,
            observed: o,
            details: `${o} · agreement with that oracle for this case, not a NIST expected value`,
          }
        },
      })
    }
  }
  // A supplied k is accepted for P-256/384/521 only; the EC parameter group
  // also lists secp256k1, so pin the documented refusal there:
  // C_SignInit(CKM_ECDSA, k) with a secp256k1 key → CKR_KEY_TYPE_INCONSISTENT.
  const probeId = `ecdsa-explicit-k-secp256k1-refused-${eName}`
  const probeAlg = `ECDSA explicit-k secp256k1 (${eName})`
  const probeCase =
    'Probe · C_SignInit(CKM_ECDSA, pParameter = k) with a generated secp256k1 key · expect CKR_KEY_TYPE_INCONSISTENT (a supplied k is accepted for P-256/384/521 only)'
  const probeMeta: AcvpCaseMeta = {
    origin: 'product-authored-probe',
    upstreamOperation: 'none',
    localOperation: 'sigGen-explicit-k',
    parameterSet: 'secp256k1',
    expected: 'return-code',
    expectedRv: 'CKR_KEY_TYPE_INCONSISTENT',
    source: srcOf(P),
  }
  if (kWhy) {
    await skipRow(ctx, {
      id: probeId,
      algorithm: probeAlg,
      testCase: probeCase,
      meta: probeMeta,
      why: kWhy,
    })
    return
  }
  await runRow(ctx, {
    id: probeId,
    algorithm: probeAlg,
    testCase: probeCase,
    meta: probeMeta,
    source: 'PQC Today-authored probe of the mechanism contract, not a NIST vector',
    exec: (): RowOutcome => {
      const kp = hsm_generateECKeyPair(M, h, 'secp256k1')
      const m = rawMech(M, kMech, pBytes(M, new Uint8Array(32).fill(1)))
      try {
        const rv = M._C_SignInit(h, m.ptr, kp.privHandle) >>> 0
        if (rv === CKR_OK) M._C_SignFinal?.(h, 0, 0)
        const o = `C_SignInit → ${rvName(rv)}`
        return { ok: rvName(rv) === 'CKR_KEY_TYPE_INCONSISTENT', observed: o, details: o }
      } finally {
        m.free()
        destroy(M, h, kp.privHandle)
        destroy(M, h, kp.pubHandle)
      }
    },
  })
}

interface EddsaSigGenGroup {
  tgId: number
  testType: string
  curve: string
  d: string
  q: string
  preHash: boolean
  tests: { tcId: number; message: string; context?: string; signature: string }[]
}

export async function runEddsaSigGenAcvpSection(ctx: ClassicalSectionCtx): Promise<void> {
  const { M, hSession: h, eName, mechs } = ctx
  const f = (await import('@/data/acvp/eddsa_siggen_acvp_test.json')).default as unknown as {
    _provenance: Provenance
    testGroups: EddsaSigGenGroup[]
  }
  const P = f._provenance
  const why = unsupportedReason(mechs, WSE_MECH.CKM_EDDSA, 'CKM_EDDSA')
  for (const g of f.testGroups) {
    const scheme = `${g.curve === 'ED-25519' ? 'Ed25519' : 'Ed448'}${g.preHash ? 'ph' : ''}`
    for (const t of g.tests) {
      const ctxBytes = hexToBytes(t.context ?? '')
      const id = `eddsa-siggen-nist-${scheme}-tg${g.tgId}-tc${t.tcId}-${eName}`
      const algorithm = `${scheme} (${eName})`
      const testCase = `SigGen · NIST EdDSA sigGen ${g.testType} tg${g.tgId}/tc${t.tcId} · ${scheme} (phFlag ${g.preHash}) · ctx ${ctxBytes.length} B · msg ${t.message.length / 2} B · byte-match (EdDSA is deterministic)`
      const meta: AcvpCaseMeta = {
        origin: 'nist-acvp-server',
        upstreamOperation: 'sigGen',
        localOperation: 'sigGen-deterministic',
        parameterSet: g.curve,
        mode: g.preHash ? 'preHash' : 'pure',
        contextBytes: ctxBytes.length,
        messageBytes: t.message.length / 2,
        parameters: { curve: g.curve, preHash: g.preHash, testType: g.testType },
        expected: 'byte-match',
        tgId: g.tgId,
        tcId: t.tcId,
        source: srcOf(P),
      }
      if (why) {
        await skipRow(ctx, { id, algorithm, testCase, meta, why })
        continue
      }
      await runRow(ctx, {
        id,
        algorithm,
        testCase,
        meta,
        source: srcTag(P),
        exec: (compare): RowOutcome => {
          const priv = importEcPrivate(
            M,
            h,
            WSE_CK.CKK_EC_EDWARDS,
            CURVE_OID[g.curve],
            hexToBytes(g.d)
          )
          const m = eddsaMech(M, g.curve, g.preHash, ctxBytes)
          try {
            if (priv.rv !== CKR_OK) {
              const o = `C_CreateObject → ${rvName(priv.rv)}`
              return { ok: false, observed: o, details: o }
            }
            const s = signRaw(M, h, m, priv.handle, hexToBytes(t.message))
            if (!s.out) {
              const o = `${s.step} → ${rvName(s.rv)}`
              return { ok: false, observed: o, details: o }
            }
            const ok = compare(s.out, t.signature, 'signature')
            return {
              ok,
              observed: ok ? 'byte-equal' : 'differs',
              details: ok
                ? `sig[${s.out.length} B] byte-equal to NIST expected`
                : `sig[${s.out.length} B] differs from NIST expected${ctxBytes.length ? ` (context ${ctxBytes.length} B, phFlag ${g.preHash})` : ''}`,
            }
          } finally {
            m.free()
            destroy(M, h, priv.handle)
          }
        },
      })
    }
  }
}
