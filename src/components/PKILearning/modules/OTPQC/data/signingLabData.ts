// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Firmware & Project Signing Lab data (workshop Step 6, new).
 *
 * Sizes:
 *  - LMS / HSS are COMPUTED from RFC 8554 §4–§6 with n = 32 (SHA-256/256):
 *      LM-OTS signature = 4 + n + p·n
 *      LMS signature    = 4 + LM-OTS signature + 4 + h·n
 *      LMS public key   = 4 + 4 + 16 + n = 56
 *      HSS signature    = 4 + (L−1)·(LMS signature + LMS public key) + LMS signature
 *      HSS public key   = 4 + 56 = 60
 *    p (n = 32) per RFC 8554 Table 1: W1 = 265, W2 = 133, W4 = 67, W8 = 34.
 *    The unit test checks H20/W8 against the hub algorithm registry (1,776 B / 60 B).
 *  - ML-DSA sizes come from the algorithm registry (FIPS 204 Table 2).
 *  - XMSS is size-only (registry, RFC 8391); no XMSS code runs here.
 *
 * No LMS or XMSS signature is computed for the lab's own parameter sets. The
 * step offers the RFC 8554 Appendix F HSS/LMS verifier sample (lms-sigver,
 * Test Case 1) and ML-DSA reference signature checks. These availability labels
 * do not record a run outcome or verify the selected plan; the panel owns those
 * outcomes. XMSS rows remain size/capacity models with no signature check.
 */
import { getAlgorithm } from '@/data/algorithmProperties'

export type LmsW = 1 | 2 | 4 | 8

export const LMOTS_P_N32: Record<LmsW, number> = { 1: 265, 2: 133, 4: 67, 8: 34 }
const N = 32
export const LMS_PUBLIC_KEY_BYTES = 4 + 4 + 16 + N // 56
export const HSS_PUBLIC_KEY_BYTES = 4 + LMS_PUBLIC_KEY_BYTES // 60

export function lmotsSignatureBytes(w: LmsW): number {
  return 4 + N + LMOTS_P_N32[w] * N
}

export function lmsSignatureBytes(h: number, w: LmsW): number {
  return 4 + lmotsSignatureBytes(w) + 4 + h * N
}

/** HSS signature with one LMS tree per level (all levels use the same h, w). */
export function hssSignatureBytes(levels: number, h: number, w: LmsW): number {
  const lms = lmsSignatureBytes(h, w)
  return 4 + (levels - 1) * (lms + LMS_PUBLIC_KEY_BYTES) + lms
}

export type SchemeId =
  | 'lms-h10-w8'
  | 'lms-h15-w8'
  | 'lms-h20-w8'
  | 'lms-h25-w8'
  | 'hss-l2-h10-w8'
  | 'hss-l2-h20-w8'
  | 'xmss-h20'
  | 'ml-dsa-65'
  | 'ml-dsa-87'

export interface SigningScheme {
  id: SchemeId
  label: string
  family: 'LMS/HSS' | 'XMSS' | 'ML-DSA'
  stateful: boolean
  signatureBytes: number
  publicKeyBytes: number
  /** total signatures one key can ever make; Infinity for stateless */
  capacity: number
  cnsa2: 'firmware-signing' | 'general-signature' | 'not-cnsa'
  /** Available reference-check family, never a completed verification result. */
  validation: 'acvp-kat' | 'rfc8554-kat' | 'simulated'
  note: string
}

function lmsScheme(h: number, levels: 1 | 2): SigningScheme {
  const id = (levels === 1 ? `lms-h${h}-w8` : `hss-l2-h${h}-w8`) as SchemeId
  return {
    id,
    label: levels === 1 ? `LMS H${h}/W8 (HSS L=1)` : `HSS L=2, H${h}+H${h}/W8`,
    family: 'LMS/HSS',
    stateful: true,
    signatureBytes: hssSignatureBytes(levels, h, 8),
    publicKeyBytes: HSS_PUBLIC_KEY_BYTES,
    capacity: 2 ** (h * levels),
    // NSA's CNSA 2.0 FAQ (version 2.2) approves only LMS and XMSS from NIST SP 800-208 for
    // National Security Systems; the multi-tree HSS and XMSSMT are not allowed there.
    cnsa2: levels === 1 ? 'firmware-signing' : 'not-cnsa',
    validation: 'rfc8554-kat',
    note:
      levels === 1
        ? 'One tree: every signature consumes one one-time key, tracked by a counter that must never repeat.'
        : 'Two levels: the top tree signs bottom trees, so new bottom trees can be made without a new root of trust. NIST SP 800-208 approves HSS, but NSA allows only LMS and XMSS from SP 800-208 in National Security Systems and says the multi-tree HSS is not allowed, so SP 800-208 approval does not imply CNSA 2.0 approval.',
  }
}

const mldsa65 = getAlgorithm('ML-DSA-65')
const mldsa87 = getAlgorithm('ML-DSA-87')
const xmss = getAlgorithm('XMSS-SHA2_20')

export const SIGNING_SCHEMES: SigningScheme[] = [
  lmsScheme(10, 1),
  lmsScheme(15, 1),
  lmsScheme(20, 1),
  lmsScheme(25, 1),
  lmsScheme(10, 2),
  lmsScheme(20, 2),
  {
    id: 'xmss-h20',
    label: 'XMSS-SHA2_20_256',
    family: 'XMSS',
    stateful: true,
    signatureBytes: xmss.signatureOrCiphertextBytes,
    publicKeyBytes: xmss.publicKeyBytes,
    capacity: 2 ** 20,
    cnsa2: 'firmware-signing',
    validation: 'simulated',
    note: 'Stateful like LMS, with larger signatures. Size-only here.',
  },
  {
    id: 'ml-dsa-65',
    label: 'ML-DSA-65',
    family: 'ML-DSA',
    stateful: false,
    signatureBytes: mldsa65.signatureOrCiphertextBytes,
    publicKeyBytes: mldsa65.publicKeyBytes,
    capacity: Infinity,
    cnsa2: 'not-cnsa',
    validation: 'acvp-kat',
    note: 'Stateless. Category 3 — fine for most commercial OT, but CNSA 2.0 requires ML-DSA-87.',
  },
  {
    id: 'ml-dsa-87',
    label: 'ML-DSA-87',
    family: 'ML-DSA',
    stateful: false,
    signatureBytes: mldsa87.signatureOrCiphertextBytes,
    publicKeyBytes: mldsa87.publicKeyBytes,
    capacity: Infinity,
    cnsa2: 'general-signature',
    validation: 'acvp-kat',
    note: 'Stateless; the CNSA 2.0 signature parameter set. No counter to protect.',
  },
]

export const getScheme = (id: SchemeId): SigningScheme =>
  SIGNING_SCHEMES.find((s) => s.id === id) ?? SIGNING_SCHEMES[0]

export type SigningUse = 'firmware' | 'project'

export interface SigningPlanInputs {
  scheme: SchemeId
  use: SigningUse
  /** signatures per year across the whole key */
  signaturesPerYear: number
  /** signing HSMs / sites (stateful only) */
  statePartitions: number
  /** years the key must keep signing */
  serviceYears: number
}

export const DEFAULT_SIGNING_PLAN: SigningPlanInputs = {
  scheme: 'lms-h20-w8',
  use: 'firmware',
  signaturesPerYear: 200,
  statePartitions: 2,
  serviceYears: 20,
}

export interface SigningPlanResult {
  scheme: SigningScheme
  /** signatures available to each HSM */
  perPartitionCapacity: number
  /** public keys every verifying device must accept */
  publicKeyCount: number
  /** years until the busiest partition runs out (Infinity for stateless) */
  yearsToExhaustion: number
  coversServiceLife: boolean
  /** extra bytes per signed image compared with ECDSA P-256 (64 B) */
  extraBytesVsEcdsa: number
  warnings: string[]
}

const ECDSA_P256_SIG = getAlgorithm('ECDSA P-256').signatureOrCiphertextBytes

export function planSigning(inputs: SigningPlanInputs): SigningPlanResult {
  const scheme = getScheme(inputs.scheme)
  const partitions = scheme.stateful ? Math.max(1, Math.round(inputs.statePartitions)) : 1
  // NIST SP 800-208 forbids exporting one-time keys, so one LMS or XMSS tree cannot be split
  // between HSMs: each HSM holds its own key. Two-level HSS can give each HSM its own whole
  // bottom trees under one top-level key.
  const multiTree = scheme.id.startsWith('hss')
  const separateKeys = scheme.stateful && !multiTree && partitions > 1
  const treeSize = multiTree ? Math.sqrt(scheme.capacity) : 1
  const perPartitionCapacity = !scheme.stateful
    ? Infinity
    : separateKeys
      ? scheme.capacity
      : Math.floor(scheme.capacity / treeSize / partitions) * treeSize
  // Load spread evenly across partitions.
  const perPartitionRate = inputs.signaturesPerYear / partitions
  const yearsToExhaustion =
    !scheme.stateful || perPartitionRate <= 0
      ? Infinity
      : Math.round((perPartitionCapacity / perPartitionRate) * 10) / 10
  const coversServiceLife = yearsToExhaustion >= inputs.serviceYears

  const warnings: string[] = []
  if (scheme.stateful && !coversServiceLife)
    warnings.push(
      `Key runs out after ${yearsToExhaustion} years — before the ${inputs.serviceYears}-year service life. Use a taller tree or HSS.`
    )
  if (scheme.stateful && inputs.use === 'project')
    warnings.push(
      'Project signing happens on many engineering workstations, often offline. Keeping a stateful counter consistent there is hard — a stateless scheme (ML-DSA) fits better.'
    )
  if (scheme.stateful && partitions > 1)
    warnings.push(
      (separateKeys
        ? `NIST SP 800-208 forbids exporting one-time keys, so two HSMs cannot share one ${scheme.family === 'XMSS' ? 'XMSS' : 'LMS'} tree. Each of the ${partitions} HSMs holds its own key, and every device must accept all ${partitions} public keys.`
        : 'Each HSM holds its own bottom trees, signed by the top-level tree, so no one-time key ever leaves an HSM.') +
        ' Restoring an HSM from an old backup would reuse one-time keys — NIST SP 800-208 requires that state never be cloned or rolled back.'
    )
  if (scheme.cnsa2 === 'not-cnsa')
    warnings.push(
      scheme.family === 'LMS/HSS'
        ? 'Multi-tree HSS is approved by NIST SP 800-208 but is not allowed in National Security Systems under NSA’s CNSA 2.0 FAQ, which approves only single-tree LMS and XMSS. A single LMS tree is the CNSA 2.0 choice there; outside National Security Systems, HSS is a design choice for you to justify.'
        : 'Not a CNSA 2.0 parameter set — fine for commercial OT, not for National Security Systems.'
    )

  return {
    scheme,
    perPartitionCapacity,
    publicKeyCount: separateKeys ? partitions : 1,
    yearsToExhaustion,
    coversServiceLife,
    extraBytesVsEcdsa: scheme.signatureBytes - ECDSA_P256_SIG,
    warnings,
  }
}
