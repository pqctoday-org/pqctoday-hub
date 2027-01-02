// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Hybrid Algorithm Transition Planner (M5 / CSWP.39 §3.2.4)
 *
 * Decision-tree wizard for architects planning the transition from a traditional
 * public-key algorithm to a PQC algorithm. Computes a recommended target end-state
 * (hybrid traditional+PQC, hybrid PQC+PQC, pure PQC, or crypto-gateway fallback)
 * from inventory + constraint inputs, and emits an editable migration plan
 * markdown document grounded in NIST CSWP 39 §3.2.4 and Fig.1.
 */
import {
  markSampleReport,
  HYBRID_TRANSITION_SAMPLE,
} from '@/components/PKILearning/common/executive/toolSamples'
import React, { useCallback, useMemo } from 'react'
import { GitBranch, ShieldCheck, ArrowRight } from 'lucide-react'
import { ArtifactBuilder } from '@/components/PKILearning/common/executive'
import type { ArtifactSection } from '@/components/PKILearning/common/executive'
import { useModuleStore } from '@/store/useModuleStore'
import { useSavedArtifactInputs } from '@/hooks/useSavedArtifactInputs'

// ─────────────────────────────────────────────────────────────────────────────
// Recommendation engine (pure function — testable in isolation)
// ─────────────────────────────────────────────────────────────────────────────

export type TargetState =
  'hybrid-traditional+PQC' | 'hybrid-PQC+PQC' | 'pure-PQC' | 'crypto-gateway'

export interface TransitionInputs {
  protocol: string
  currentAlgorithm: string
  /** 'signature' | 'kem' | 'both' */
  function: string
  /** '<1y' | '1-5y' | '5-15y' | '>15y' */
  dataLifetime: string
  /** 'greenfield' | 'in-production-with-agility' | 'in-production-without-agility' | 'legacy-frozen' */
  deploymentMaturity: string
  /** 'high' | 'medium' | 'low' | 'none' */
  cryptoAgility: string
  /** numeric year as a string, or 'none' */
  complianceDeadline: string
  /** 'strict' | 'moderate' | 'generous' */
  bandwidthBudget: string
  /**
   * Multi-select interop/compliance constraints. `'cnsa-2'` forces the CNSA 2.0
   * Category-5 parameter sets (ML-KEM-1024 / ML-DSA-87); `'fips-validated'`
   * surfaces the FIPS 140-3 validation-gap watch-out. Optional — defaults to none.
   */
  interoperabilityRequirement?: string[]
  /** 'transitional' (default: hybrid -> pure PQC) vs 'eu-hybrid-mandatory' (ANSSI PG-083 v3 / BSI TR-02102-1). */
  regulatoryHybridPosture?: 'transitional' | 'eu-hybrid-mandatory'
}

export interface TransitionRecommendation {
  targetState: TargetState
  /** Short rationale (one line) tying the recommendation to CSWP-39 §3.2.4. */
  rationale: string
  kemPair: string
  sigPair: string
  watchOuts: string[]
  hybridTargetDate: string
  sunsetDate: string
}

function deadlineYearOrDefault(input: string): number {
  if (input === 'none' || !input) return new Date().getFullYear() + 5
  const n = parseInt(input, 10)
  return Number.isFinite(n) ? n : new Date().getFullYear() + 5
}

function isLongLifetime(dataLifetime: string): boolean {
  return dataLifetime === '5-15y' || dataLifetime === '>15y'
}

function isVeryLongLifetime(dataLifetime: string): boolean {
  return dataLifetime === '>15y'
}

function hasMinimumAgility(cryptoAgility: string): boolean {
  return cryptoAgility === 'high' || cryptoAgility === 'medium'
}

function isNearDeadline(complianceDeadline: string): boolean {
  if (complianceDeadline === 'none') return false
  const year = parseInt(complianceDeadline, 10)
  return Number.isFinite(year) && year <= 2030
}

function isImmediateDeadline(complianceDeadline: string): boolean {
  if (complianceDeadline === 'none') return false
  const year = parseInt(complianceDeadline, 10)
  return Number.isFinite(year) && year <= 2027
}

function suggestKemPair(
  targetState: TargetState,
  currentAlgorithm: string,
  cnsa2: boolean,
  protocol: string
): string {
  // CNSA 2.0 mandates ML-KEM-1024 (Category 5) and discourages hybrid for NSS.
  if (cnsa2) return 'ML-KEM-1024 (FIPS 203 — CNSA 2.0 Category 5 mandate)'
  if (targetState === 'pure-PQC') return 'ML-KEM-768 (FIPS 203)'
  if (targetState === 'hybrid-PQC+PQC') return 'ML-KEM-768 + HQC-128 (PQC + PQC defense-in-depth)'
  if (targetState === 'crypto-gateway') {
    return 'Gateway-terminated ML-KEM-768 (legacy peer keeps classical KEM)'
  }
  if (protocol === 'TLS 1.2') return 'RFC 10024 groups require TLS 1.3. Plan a protocol upgrade.'
  if (protocol === 'IKEv2 / IPsec') {
    return 'ECDH / X25519 + ML-KEM-768 via IKEv2 Multiple Key Exchanges (RFC 9370) + RFC 9242 IKE_INTERMEDIATE (SP 800-227 combiner)'
  }
  if (protocol === 'SSH') {
    return 'mlkem768x25519-sha256 (RFC 10042 SSH hybrid key exchange)'
  }
  if (protocol === 'S/MIME') {
    return 'ECDH + ML-KEM-768 via CMS KEMRecipientInfo (RFC 9629) / NIST SP 800-227 combiner'
  }
  if (protocol !== 'TLS 1.3')
    return 'Identify a published or explicitly supported hybrid key exchange (per NIST SP 800-227) for this protocol.'
  if (currentAlgorithm === 'ECDH-P256') {
    return 'SecP256r1MLKEM768 (RFC 10024)'
  }
  return 'X25519MLKEM768 (RFC 10024)'
}

const COMPOSITE_SIGNATURE_CANDIDATES = new Map([
  ['RSA-2048', 'ML-DSA-44 + RSA-2048 PSS'],
  ['RSA-3072', 'ML-DSA-65 + RSA-3072 PSS'],
  ['RSA-4096', 'ML-DSA-65 + RSA-4096 PSS'],
  ['ECDSA-P256', 'ML-DSA-65 + ECDSA P-256'],
  ['ECDSA-P384', 'ML-DSA-87 + ECDSA P-384'],
  ['Ed25519', 'ML-DSA-65 + Ed25519'],
])

function suggestSigPair(
  targetState: TargetState,
  currentAlgorithm: string,
  cnsa2: boolean,
  protocol: string
): string {
  // CNSA 2.0 mandates ML-DSA-87 (Category 5).
  if (cnsa2) return 'ML-DSA-87 (FIPS 204 — CNSA 2.0 Category 5 mandate)'
  if (targetState === 'pure-PQC') return 'ML-DSA-65 (FIPS 204)'
  if (targetState === 'hybrid-PQC+PQC') {
    return 'ML-DSA-65 (FIPS 204) + SLH-DSA-SHA2-128s (FIPS 205, hash-based)'
  }
  if (targetState === 'crypto-gateway') {
    return 'Gateway-terminated ML-DSA-65 (legacy peer keeps classical sig)'
  }
  const profile = COMPOSITE_SIGNATURE_CANDIDATES.get(currentAlgorithm)
  const rfcLabel =
    protocol === 'S/MIME' ? 'RFC 10082 CMS/S/MIME profile' : 'RFC 10073 X.509 profile'
  return profile
    ? `${profile} (${rfcLabel}). Confirm signature scheme support in the application.`
    : 'Record the current signing key separately before selecting a compatible signature profile.'
}

function watchOutsForTarget(targetState: TargetState, bandwidthBudget: string): string[] {
  const base: Record<TargetState, string[]> = {
    'hybrid-traditional+PQC': [
      'Handshake size grows: ML-KEM-768 public key is 1184 B, ciphertext 1088 B; ML-DSA-65 signature is 3309 B.',
      'Plan a second transition when the traditional half is disallowed (CSWP-39 §3.2.4).',
      'Downgrade-attack risk if cipher-suite negotiation is not integrity-protected.',
    ],
    'hybrid-PQC+PQC': [
      'Two PQC algorithms means two parameter sets, two code paths, double the side-channel surface.',
      'Useful while PQC confidence is still building; revisit annually.',
      'Larger handshake than single-PQC; verify peers can parse composite formats.',
    ],
    'pure-PQC': [
      'No fallback if a vulnerability is found in the chosen PQC algorithm — crypto-agility is essential.',
      'Confirm all peers in the trust boundary support the chosen algorithm before cutover.',
      'Hash-based signatures (SLH-DSA, LMS, XMSS) are an option for the most conservative deployments.',
    ],
    'crypto-gateway': [
      'Hub planning prompt: review the gateway lifecycle and choose any exit/sunset criteria appropriate to the example. CSWP-39 §4.6 does not prescribe a sunset date.',
      'Gateway becomes a single point of failure and a high-value target; harden accordingly.',
      'Plaintext or re-encrypted traffic between gateway and legacy peer must stay inside trusted boundary.',
    ],
  }
  const list = [...base[targetState]]
  if (bandwidthBudget === 'strict') {
    list.push(
      'Bandwidth budget is strict — measure handshake size against link budget before committing.'
    )
  }
  return list
}

function rationaleForTarget(targetState: TargetState): string {
  switch (targetState) {
    case 'hybrid-traditional+PQC':
      return 'Hybrid public-key algorithms continue using the well-tested, traditional public-key algorithms while study of the new PQC algorithms continues and implementations mature (CSWP-39 §3.2.4).'
    case 'hybrid-PQC+PQC':
      return 'Two PQC algorithms provide belt-and-suspenders coverage during the early-PQC confidence period — CSWP-39 §3.2.4 notes that SDOs are considering hybrids of more than one PQC algorithm.'
    case 'pure-PQC':
      return 'CSWP-39 §3.2.4 (Fig. 1) shows pure PQC as one path from traditional algorithms, directly or after a hybrid step; choose it when the system has the crypto-agility to swap algorithms again later if needed.'
    case 'crypto-gateway':
      return 'CSWP-39 §4.6 describes an external crypto gateway that can help provide system-level crypto agility when direct legacy modifications are not feasible. Review/exit planning here is Hub guidance, not a sunset requirement from that section.'
  }
}

/**
 * Recommend a transition pathway from inventory + constraint inputs.
 * Pure function — no React, no state, no I/O. Unit-tested directly.
 */
export function recommendTransitionPathway(inputs: TransitionInputs): TransitionRecommendation {
  const {
    currentAlgorithm,
    dataLifetime,
    deploymentMaturity,
    cryptoAgility,
    complianceDeadline,
    bandwidthBudget,
    function: cryptoFunction = 'both',
    interoperabilityRequirement = [],
  } = inputs

  const cnsa2 = interoperabilityRequirement.includes('cnsa-2')
  const fipsRequired = interoperabilityRequirement.includes('fips-validated')
  const classicalPeers = interoperabilityRequirement.includes('classical-peers')
  const hybridPeers = interoperabilityRequirement.includes('hybrid-peers')
  const euHybridMandatory = inputs.regulatoryHybridPosture === 'eu-hybrid-mandatory'

  let targetState: TargetState

  // Rule 1: legacy-frozen + no agility -> gateway (CSWP-39 §4.6)
  if (cryptoAgility === 'none' && deploymentMaturity === 'legacy-frozen') {
    targetState = 'crypto-gateway'
  }
  // Rule 1b: CNSA 2.0 mandates pure Category-5 PQC (ML-KEM-1024 / ML-DSA-87) and discourages hybrid
  else if (cnsa2) {
    targetState = 'pure-PQC'
  }
  // Rule 1c: ANSSI PG-083 v3 / BSI TR-02102-1 require ongoing classical + PQC hybridization
  else if (euHybridMandatory) {
    targetState = 'hybrid-traditional+PQC'
  }
  // Rule 2: greenfield + reasonable deadline (and no classical-only peer constraint) -> pure PQC directly
  else if (
    deploymentMaturity === 'greenfield' &&
    !classicalPeers &&
    (complianceDeadline === 'none' ||
      parseInt(complianceDeadline, 10) >= 2030 ||
      !Number.isFinite(parseInt(complianceDeadline, 10)))
  ) {
    targetState = 'pure-PQC'
  }
  // Rule 3: classical-only peer interop requires hybrid traditional+PQC transition
  else if (classicalPeers) {
    targetState = 'hybrid-traditional+PQC'
  }
  // Rule 4: very-long lifetime OR immediate deadline (without hybrid-peer constraint) -> hybrid PQC+PQC
  else if (
    !hybridPeers &&
    (isVeryLongLifetime(dataLifetime) || isImmediateDeadline(complianceDeadline))
  ) {
    targetState = 'hybrid-PQC+PQC'
  }
  // Rule 5: long lifetime + agility + near deadline -> hybrid traditional+PQC (transition step)
  else if (
    isLongLifetime(dataLifetime) &&
    hasMinimumAgility(cryptoAgility) &&
    isNearDeadline(complianceDeadline)
  ) {
    targetState = 'hybrid-traditional+PQC'
  }
  // Default: hybrid traditional+PQC (the safest mid-transition pathway)
  else {
    targetState = 'hybrid-traditional+PQC'
  }

  const currentYear = new Date().getFullYear()
  const deadlineYear = deadlineYearOrDefault(complianceDeadline)
  const hybridTargetYear =
    deadlineYear <= currentYear + 1
      ? Math.max(currentYear, deadlineYear)
      : Math.max(currentYear + 1, deadlineYear - 2)
  const hybridTargetDate =
    hybridTargetYear === deadlineYear ? `Q2 ${hybridTargetYear}` : `Q4 ${hybridTargetYear}`
  const sunsetDate = `Q4 ${deadlineYear}`

  // A KEM-only or signature-only deployment doesn't need the other pair.
  let kemPair = suggestKemPair(targetState, currentAlgorithm, cnsa2, inputs.protocol)
  let sigPair = suggestSigPair(targetState, currentAlgorithm, cnsa2, inputs.protocol)
  if (cryptoFunction === 'kem') sigPair = 'Not applicable — KEM-only function'
  if (cryptoFunction === 'signature') kemPair = 'Not applicable — signature-only function'

  // A transport gateway cannot replace an artifact signature or an issuer trust path.
  if (
    targetState === 'crypto-gateway' &&
    (inputs.protocol === 'Code signing' || inputs.protocol === 'Certificate hierarchy')
  ) {
    kemPair = 'Not applicable to the signed-object trust path'
    sigPair =
      'Native signer / issuer and validator transition required; a transport gateway does not replace signatures or trust anchors'
  }

  const watchOuts = watchOutsForTarget(targetState, bandwidthBudget)
  if (cnsa2) {
    watchOuts.unshift(
      'CNSA 2.0 binding: mandates ML-KEM-1024 + ML-DSA-87 (Category 5) and discourages hybrid for National Security Systems — prefer pure-PQC at these parameter sets.'
    )
  }
  if (euHybridMandatory && !cnsa2) {
    watchOuts.unshift(
      'ANSSI PG-083 v3 / BSI TR-02102-1 posture: classical + PQC hybridisation is currently required (except standalone hash-based signatures such as SLH-DSA). Do not auto-sunset the classical half until national guidance lifts the hybrid requirement; use NIST SP 800-227 / IETF combiners.'
    )
  }
  if (fipsRequired) {
    watchOuts.push(
      'FIPS-validated module required: gate production on an Active FIPS 140-3 CMVP module certificate whose Approved Algorithms list includes the PQC algorithm you need — not on algorithm GA, an ACVP/CAVP algorithm certificate, or FIPS 140-2 (moved to the CMVP Historical List in September 2026). As of 24 Sep 2026 such certificates exist (e.g. Level 3 HSMs #5282, #5450, #5497, #5503; ML-KEM in the Level 1 AWS-LC module #5314), but most active certificates list no PQC algorithm.'
    )
  }

  return {
    targetState,
    rationale: rationaleForTarget(targetState),
    kemPair,
    sigPair,
    watchOuts,
    hybridTargetDate,
    sunsetDate,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CSWP-39 §3.2.4 verbatim quote (sanitized to ASCII)
// ─────────────────────────────────────────────────────────────────────────────

export const CSWP39_324_QUOTE =
  'One use case for hybrid public-key algorithms is to continue using the well-tested, traditional public-key algorithms while study of the new PQC algorithms continues and implementations mature. Choosing a hybrid algorithm may lead to a second transition when the traditional algorithm is disallowed.'

// ─────────────────────────────────────────────────────────────────────────────
// Wizard section definitions
// ─────────────────────────────────────────────────────────────────────────────

const SECTIONS: ArtifactSection[] = [
  {
    id: 'inventory',
    title: 'Step 1 — Inventory',
    description: 'Which protocol or asset is this transition plan for?',
    fields: [
      {
        id: 'protocol',
        label: 'Protocol / asset',
        type: 'select',
        options: [
          { value: 'TLS 1.3', label: 'TLS 1.3' },
          { value: 'TLS 1.2', label: 'TLS 1.2' },
          { value: 'IKEv2 / IPsec', label: 'IKEv2 / IPsec' },
          { value: 'SSH', label: 'SSH' },
          { value: 'S/MIME', label: 'S/MIME' },
          { value: 'Code signing', label: 'Code signing' },
          { value: 'Certificate hierarchy', label: 'Certificate hierarchy (PKI)' },
          { value: 'Custom protocol', label: 'Custom protocol' },
        ],
        defaultValue: 'TLS 1.3',
      },
      {
        id: 'currentAlgorithm',
        label: 'Algorithm in use today',
        type: 'select',
        options: [
          { value: 'RSA-2048', label: 'RSA-2048' },
          { value: 'RSA-3072', label: 'RSA-3072' },
          { value: 'RSA-4096', label: 'RSA-4096' },
          { value: 'ECDSA-P256', label: 'ECDSA-P256' },
          { value: 'ECDSA-P384', label: 'ECDSA-P384' },
          { value: 'Ed25519', label: 'Ed25519' },
          { value: 'ECDH-P256', label: 'ECDH-P256' },
          { value: 'X25519', label: 'X25519' },
        ],
        defaultValue: 'X25519',
      },
      {
        id: 'function',
        label: 'Cryptographic function',
        type: 'select',
        options: [
          { value: 'signature', label: 'Digital signature' },
          { value: 'kem', label: 'Key encapsulation / key exchange' },
          { value: 'both', label: 'Both signature and KEM' },
        ],
        defaultValue: 'kem',
      },
      {
        id: 'dataLifetime',
        label: 'Data lifetime (HNDL exposure window)',
        type: 'select',
        options: [
          { value: '<1y', label: 'Less than 1 year' },
          { value: '1-5y', label: '1 - 5 years' },
          { value: '5-15y', label: '5 - 15 years' },
          { value: '>15y', label: 'More than 15 years' },
        ],
        defaultValue: '5-15y',
      },
      {
        id: 'deploymentMaturity',
        label: 'Deployment maturity',
        type: 'select',
        options: [
          { value: 'greenfield', label: 'Greenfield (new build)' },
          {
            value: 'in-production-with-agility',
            label: 'In production - crypto-agile (modular APIs)',
          },
          {
            value: 'in-production-without-agility',
            label: 'In production - not agile (config rebuild required)',
          },
          { value: 'legacy-frozen', label: 'Legacy / firmware-frozen' },
        ],
        defaultValue: 'in-production-with-agility',
      },
    ],
  },
  {
    id: 'constraints',
    title: 'Step 2 — Constraints',
    description: 'What limits your choices?',
    fields: [
      {
        id: 'interoperabilityRequirement',
        label: 'Interoperability requirements',
        type: 'checklist',
        options: [
          { value: 'classical-peers', label: 'Must interop with non-PQC peers' },
          { value: 'hybrid-peers', label: 'Must interop with hybrid-only peers' },
          { value: 'fips-validated', label: 'FIPS-validated crypto module required' },
          { value: 'cnsa-2', label: 'CNSA 2.0 timeline binding' },
          { value: 'downgrade-protection', label: 'Downgrade-protection mandatory' },
        ],
        defaultValue: ['classical-peers', 'downgrade-protection'],
      },
      {
        id: 'regulatoryHybridPosture',
        label: 'Regulatory hybrid posture',
        type: 'select',
        options: [
          {
            value: 'transitional',
            label: 'Transitional hybrid -> Pure PQC (NIST / UK NCSC)',
          },
          {
            value: 'eu-hybrid-mandatory',
            label: 'Hybrid required under current ANSSI / BSI guidance — reassess before sunset',
          },
        ],
        defaultValue: 'transitional',
      },
      {
        id: 'peerCapability',
        label: 'Sample TLS peer capability',
        type: 'select',
        helperText: 'This comparison applies to the suggested hybrid TLS 1.3 key exchange.',
        defaultValue: 'unknown',
        options: [
          { value: 'unknown', label: 'Capability unknown' },
          { value: 'hybrid', label: 'Supports selected hybrid group' },
          { value: 'classical', label: 'Classical group only' },
        ],
      },
      {
        id: 'fallbackPolicy',
        label: 'Classical fallback policy',
        type: 'select',
        defaultValue: 'block',
        options: [
          { value: 'block', label: 'Require the hybrid group' },
          { value: 'allow', label: 'Allow separate classical connection' },
        ],
      },
      {
        id: 'bandwidthBudget',
        label: 'Bandwidth budget',
        type: 'select',
        options: [
          { value: 'strict', label: 'Strict (constrained IoT, satellite, smartcard)' },
          { value: 'moderate', label: 'Moderate (typical TLS server)' },
          { value: 'generous', label: 'Generous (server-side, no embedded constraint)' },
        ],
        defaultValue: 'moderate',
      },
      {
        id: 'cryptoAgility',
        label: 'Crypto agility',
        type: 'select',
        options: [
          { value: 'high', label: 'High (modular APIs, hot-swap)' },
          { value: 'medium', label: 'Medium (config-file driven)' },
          { value: 'low', label: 'Low (hardcoded, recompile required)' },
          { value: 'none', label: 'None (firmware-baked, legacy)' },
        ],
        defaultValue: 'medium',
      },
      {
        id: 'complianceDeadline',
        label: 'Compliance deadline',
        type: 'select',
        options: [
          { value: '2027', label: '2027' },
          { value: '2030', label: '2030' },
          { value: '2033', label: '2033' },
          { value: '2035', label: '2035' },
          { value: 'none', label: 'No fixed deadline' },
        ],
        defaultValue: '2030',
      },
    ],
  },
  {
    id: 'plan',
    title: 'Step 3 — Plan narrative (editable)',
    description:
      'Edit the narrative, risks, and validation steps that will appear in the exported plan.',
    fields: [
      {
        id: 'summary',
        label: 'Transition narrative',
        type: 'textarea',
        placeholder:
          'e.g., Move TLS 1.3 from X25519 to X25519MLKEM768 by Q4-2028, then to pure ML-KEM-768 by Q4-2030 once peer support is universal.',
      },
      {
        id: 'risks',
        label: 'Risks',
        type: 'textarea',
        defaultValue: [
          '- Downgrade attack on negotiated cipher suite if integrity-protection is absent',
          '- Interop break with peers that have not adopted the chosen hybrid format',
          '- Handshake-size performance regression on bandwidth-constrained links',
          '- Second-transition cost when the traditional half is disallowed',
        ].join('\n'),
      },
      {
        id: 'validation',
        label: 'Validation steps',
        type: 'textarea',
        defaultValue: [
          '- Test handshake against a hybrid-aware peer in a controlled environment',
          '- Run an interop matrix across vendor stacks (OpenSSL, BoringSSL, Rustls)',
          '- Check the current IETF specification and provider support for the selected profile',
          '- Capture handshake-size metrics; compare to baseline before rollout',
          '- Test the permitted recovery configuration and negotiated key exchange group',
        ].join('\n'),
      },
    ],
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Markdown preview
// ─────────────────────────────────────────────────────────────────────────────

function targetStateLabel(targetState: TargetState): string {
  switch (targetState) {
    case 'hybrid-traditional+PQC':
      return 'Hybrid (Traditional + PQC)'
    case 'hybrid-PQC+PQC':
      return 'Hybrid (PQC + PQC) - defense in depth'
    case 'pure-PQC':
      return 'Pure PQC'
    case 'crypto-gateway':
      return 'Crypto Gateway (CSWP-39 §4.6 mitigation)'
  }
}

function dataLifetimeLabel(v: string): string {
  switch (v) {
    case '<1y':
      return 'Less than 1 year'
    case '1-5y':
      return '1 - 5 years'
    case '5-15y':
      return '5 - 15 years'
    case '>15y':
      return 'More than 15 years'
    default:
      return v || 'Unspecified'
  }
}

function sanitiseAscii(md: string): string {
  return md
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/→/g, '->')
    .replace(/§/g, 'Section ')
}

/** Target/purpose planning recipes reuse the direct-replacement and transport
 * boundary checks taught by the module's mitigation/migration workshop. They
 * select no wire format, prove no peer support and change no scheduling policy. */
function selectedTargetRecipe(inputs: TransitionInputs, rec: TransitionRecommendation): string {
  const signedObjects =
    inputs.protocol === 'Code signing' || inputs.protocol === 'Certificate hierarchy'
  const operations =
    inputs.function === 'signature'
      ? `signing and validation (${rec.sigPair})`
      : inputs.function === 'kem'
        ? `key establishment (${rec.kemPair})`
        : `key establishment (${rec.kemPair}) and signing / validation (${rec.sigPair})`
  const inventory = signedObjects
    ? 'Map the signer or issuer, signed objects, validators and trust anchors.'
    : `Map the ${inputs.protocol} endpoints, selected ${inputs.function} operations and trust boundaries.`
  const test =
    inputs.function === 'signature' || signedObjects
      ? 'Test sample signed objects with intended validators, including altered-object and untrusted-key rejection.'
      : inputs.function === 'kem'
        ? 'Test selected key establishment between intended peers, including incompatible-peer rejection and negotiated-parameter inspection.'
        : 'Test selected key establishment and signed authentication with intended peers; reject incompatible parameters, altered signed inputs and untrusted keys.'
  const steps = [inventory]
  let boundary: string
  switch (rec.targetState) {
    case 'pure-PQC':
      steps.push(
        `Confirm supplier and peer algorithm / format support for standalone ${operations}; pilot this single-PQC target directly, rather than adding a hybrid phase.`,
        test,
        'Distribute the required trust material and configuration to the validated peer set; stage cutover with a tested recovery configuration.',
        'Retire obsolete classical keys / trust only after dependent validators and recovery paths have been checked. Retain crypto-agility for later algorithm replacement.'
      )
      boundary =
        'Pure PQC covers only the configured and tested operations and peer set. Other protocols, stored data, legacy validators and implementation security remain outside this plan.'
      break
    case 'crypto-gateway':
      if (signedObjects) {
        steps.push(
          'Follow the native trust-path replacement recipe: compare a supported signer / issuer upgrade or replacement with validator algorithm and format support.',
          test,
          'Distribute new trust material; plan compatibility, rollback and retirement of legacy trust.',
          'Evaluate a separately scoped transport gateway only for connections to these systems, never as replacement for the signed objects or their validation.'
        )
        boundary =
          'A TLS gateway does not reissue certificates, replace artifact signatures or update consumer trust anchors. The selected signed-object trust path still needs native migration.'
      } else {
        steps.push(
          `Identify external-to-gateway and gateway-to-legacy legs for ${inputs.protocol}; confirm a supported transport gateway and the existing selected operation before deployment.`,
          `Pilot the supported external-leg operation (${operations}); retain and explicitly test the legacy leg and its existing algorithm (${inputs.currentAlgorithm}).`,
          test,
          'Test both legs, gateway identity / trust material, incompatible peers, recovery and the measured link budget before staging rollout.',
          'Keep plaintext or re-encrypted legacy traffic inside the declared trusted boundary; harden and update the gateway, then review replacement and exit criteria for the legacy system.'
        )
        boundary =
          'Protection terminates at the gateway. The legacy leg and endpoint remain classical or plaintext as configured; the gateway is a high-value trust boundary, not end-to-end PQC.'
      }
      break
    case 'hybrid-PQC+PQC':
      steps.push(
        `Confirm both PQC algorithms, their combined format and validator / peer support for ${operations}.`,
        test,
        'Pilot both selected PQC components and test the combined verification / key-establishment policy, recovery and link budget before staging rollout.',
        'Maintain both supported PQC code paths and crypto-agility; review confidence and any later consolidation with new compatibility tests. There is no traditional half to sunset in this target.'
      )
      boundary =
        'Two PQC components do not establish a secure combiner, implemented profile or universal peer support. The selected protocol format and combination policy must be supported and tested.'
      break
    default:
      steps.push(
        `Confirm the traditional and PQC components, combined format and peer support for ${operations}.`,
        test,
        'Pilot the supported hybrid configuration, inspect negotiated parameters / validation policy, test rollback and link budget, then stage rollout.',
        'Prepare and test the later standalone-PQC configuration before retiring the traditional half; include dependent peers and trust material in that second transition.'
      )
      boundary =
        'Hybrid protection depends on the actual supported combination and authentication policy; an algorithm pairing label does not demonstrate downgrade resistance or deployment coverage.'
  }
  return (
    `### Selected-target recipe: ${rec.targetState} / ${inputs.function}\n\n` +
    steps.map((step, index) => `${index + 1}. ${step}`).join('\n') +
    `\n\nResidual trust boundary: ${boundary}\n\n`
  )
}

export function renderHybridTransitionMarkdown(
  data: Record<string, Record<string, string | string[]>>
): string {
  const inv = data.inventory ?? {}
  const con = data.constraints ?? {}
  const plan = data.plan ?? {}

  const interop = Array.isArray(con.interoperabilityRequirement)
    ? (con.interoperabilityRequirement as string[])
    : []

  const inputs: TransitionInputs = {
    protocol: (inv.protocol as string) || 'TLS 1.3',
    currentAlgorithm: (inv.currentAlgorithm as string) || 'X25519',
    function: (inv.function as string) || 'kem',
    dataLifetime: (inv.dataLifetime as string) || '5-15y',
    deploymentMaturity: (inv.deploymentMaturity as string) || 'in-production-with-agility',
    cryptoAgility: (con.cryptoAgility as string) || 'medium',
    complianceDeadline: (con.complianceDeadline as string) || '2030',
    bandwidthBudget: (con.bandwidthBudget as string) || 'moderate',
    interoperabilityRequirement: interop,
    regulatoryHybridPosture:
      con.regulatoryHybridPosture === 'eu-hybrid-mandatory'
        ? 'eu-hybrid-mandatory'
        : 'transitional',
  }

  const rec = recommendTransitionPathway(inputs)

  const interopLabels: Record<string, string> = {
    'classical-peers': 'Must interop with non-PQC peers',
    'hybrid-peers': 'Must interop with hybrid-only peers',
    'fips-validated': 'FIPS-validated crypto module required',
    'cnsa-2': 'CNSA 2.0 timeline binding',
    'downgrade-protection': 'Downgrade-protection mandatory',
  }

  const deploymentMaturityLabels: Record<string, string> = {
    greenfield: 'Greenfield (not yet deployed)',
    pilot: 'Pilot / staging',
    'in-production-with-agility': 'In production (modular / config-driven crypto)',
    'in-production-hardcoded': 'In production (hardcoded / firmware-coupled)',
    legacy: 'Legacy / end-of-support platform',
  }
  const cryptoAgilityLabels: Record<string, string> = {
    high: 'High (modular APIs, hot-swap)',
    medium: 'Medium (config-file driven)',
    low: 'Low (hardcoded, recompile required)',
    none: 'None (firmware-baked, legacy)',
  }

  let md = `# Hybrid Algorithm Transition Plan - ${inputs.protocol}\n\n`
  md += `*Aligned to NIST CSWP 39 Section 3.2.4 (Hybrid Cryptographic Algorithms) and Fig.1.*\n`
  md += `*https://doi.org/10.6028/NIST.CSWP.39-upd1*\n\n`

  md += `## 1. Current State\n\n`
  md += `- Protocol: ${inputs.protocol}\n`
  md += `- Algorithm in use: ${inputs.currentAlgorithm} (${inputs.function})\n`
  md += `- Data lifetime: ${dataLifetimeLabel(inputs.dataLifetime)}\n`
  md += `- Deployment maturity: ${deploymentMaturityLabels[inputs.deploymentMaturity] ?? inputs.deploymentMaturity}\n`
  md += `- Crypto agility: ${cryptoAgilityLabels[inputs.cryptoAgility] ?? inputs.cryptoAgility}\n\n`

  md += `## 2. Constraints\n\n`
  md += `- Interop requirements: ${interop.length === 0 ? 'None specified' : interop.map((k) => interopLabels[k] ?? k).join('; ')}\n`
  md += `- Bandwidth budget: ${inputs.bandwidthBudget}\n`
  md += `- Compliance deadline: ${inputs.complianceDeadline}\n\n`

  md += `## 3. Recommended Transition Pathway\n\n`
  md += `**Recommendation: ${targetStateLabel(rec.targetState)}**\n\n`
  md += `${rec.rationale}\n\n`
  md += `> "${CSWP39_324_QUOTE}"\n`
  md += `> -- NIST CSWP 39 Section 3.2.4\n\n`
  md += `### Algorithm pairing\n\n`
  md += `- KEM: ${rec.kemPair}\n`
  md += `- Signature: ${rec.sigPair}\n\n`
  if (
    inputs.protocol === 'TLS 1.3' &&
    inputs.function !== 'signature' &&
    rec.targetState === 'hybrid-traditional+PQC' &&
    !interop.includes('cnsa-2')
  ) {
    const supportsHybrid = con.peerCapability === 'hybrid'
    const classicalOnly = con.peerCapability === 'classical'
    const allowClassical = con.fallbackPolicy === 'allow'
    const group = inputs.currentAlgorithm === 'ECDH-P256' ? 'secp256r1' : 'X25519'
    md += '### Sample peer decision\n\n'
    md += `- Peer: ${supportsHybrid ? 'Supports selected hybrid group' : classicalOnly ? 'Classical group only' : 'Capability unknown'}\n`
    md += `- Policy: ${allowClassical ? 'Allow separate classical connection' : 'Require the hybrid group'}\n\n`
    if (supportsHybrid) {
      md += 'Shared hybrid group is eligible for the modeled exchange.\n\n'
    } else if (classicalOnly) {
      md += allowClassical
        ? `Separate ${group} exchange is allowed by the sample policy. It remains classical.\n\n`
        : 'Connection blocked by the sample policy.\n\n'
      if (!allowClassical && interop.includes('classical-peers')) {
        md +=
          'The interop requirement and the fallback policy conflict. Plan a peer upgrade or an explicitly scoped exception.\n\n'
      }
    } else {
      md += 'Check the peer’s supported groups before deciding if it can connect.\n\n'
    }
    md += `The worksheet assumes both peers support ${group} as the separate classical group. Verify the negotiated group and signature scheme with real peers. [RFC 10024, Section 4](https://www.rfc-editor.org/rfc/rfc10024.html#section-4).\n\n`
  }
  md += `### Watch-outs\n\n`
  for (const w of rec.watchOuts) md += `- ${w}\n`
  md += `\n`

  md += `## 4. Migration Plan\n\n`
  const userSummary = (plan.summary as string) || ''
  if (userSummary) md += `${userSummary}\n\n`
  const isHybridTarget =
    rec.targetState === 'hybrid-traditional+PQC' || rec.targetState === 'hybrid-PQC+PQC'
  if (isHybridTarget && inputs.protocol === 'TLS 1.2' && inputs.function !== 'signature') {
    md +=
      'Schedule prerequisite: upgrade the protocol and verify support before planning a hybrid key exchange pilot.\n\n'
  } else if (isHybridTarget) {
    // These are this function's internally generated Q2/Q4 labels, not parsed user dates.
    const hybridYear = Number(rec.hybridTargetDate.slice(3))
    const sunsetYear = Number(rec.sunsetDate.slice(3))
    if (hybridYear > sunsetYear) {
      md += `Schedule gap: the suggested hybrid milestone ${rec.hybridTargetDate} is later than the selected sunset ${rec.sunsetDate}. The generated pathway and phases are omitted because their dates would run backwards. The selected endpoint has not been moved. Review sequencing, durations and constraints with your own planning tools before using a delivery plan.\n\n`
    } else {
      if (!userSummary) {
        md +=
          inputs.regulatoryHybridPosture === 'eu-hybrid-mandatory'
            ? `Transition pathway for ${inputs.protocol}: ${inputs.currentAlgorithm} -> ${rec.kemPair} / ${rec.sigPair} (target ${rec.hybridTargetDate}) -> Hybrid retained under ANSSI/BSI guidance (reassess ${rec.sunsetDate}).\n\n`
            : `Transition pathway for ${inputs.protocol}: ${inputs.currentAlgorithm} -> ${rec.kemPair} / ${rec.sigPair} (target ${rec.hybridTargetDate}) -> Pure PQC (target ${rec.sunsetDate}).\n\n`
      }
      md += `Illustrative hybrid sequence — planning prompts, not an approved delivery plan.\n\n`
      md += `Coarse quarter labels do not establish delivery feasibility or enough time for rollout and validation; equal milestone and sunset labels leave those durations unassessed.\n\n`
      md += `- Phase 1 (now -> ${rec.hybridTargetDate}): deploy hybrid pairing in pilot, then production\n`
      md += `- Phase 2 (${rec.hybridTargetDate} -> ${rec.sunsetDate}): monitor PQC confidence; prepare and test any later standalone-PQC config\n`
      md +=
        rec.targetState === 'hybrid-traditional+PQC'
          ? inputs.regulatoryHybridPosture === 'eu-hybrid-mandatory'
            ? `- Phase 3 (${rec.sunsetDate} and after): retain classical + PQC hybrid required under current ANSSI/BSI guidance; reassess standalone PQC only if national guidance changes\n\n`
            : `- Phase 3 (${rec.sunsetDate} and after): sunset classical half only after standalone-PQC validation\n\n`
          : `- Phase 3 (${rec.sunsetDate} and after): review the two-PQC configuration and any tested consolidation; no classical half is present\n\n`
    }
  } else {
    md += `Selected endpoint / review label: ${rec.sunsetDate}. This existing planning label does not prescribe a gateway sunset or establish rollout duration. The recipe below has no invented intermediate milestone.\n\n`
  }

  md += selectedTargetRecipe(inputs, rec)

  md += `Risks and validation notes are editable worksheet fields and may retain generic hybrid examples. They are not automatically generated or validated from the recommendation; review them for the target and protocol.\n\n`

  md += `### Risks\n\n`
  md += `${(plan.risks as string) || '- (none specified)'}\n\n`

  md += `### Validation steps\n\n`
  md += `${(plan.validation as string) || '- (none specified)'}\n\n`

  md += `---\n\n`
  md += `*Generated by PQC Today Hub. Standards citation: NIST CSWP 39 Section 3.2.4 (Hybrid Cryptographic Algorithms), Fig.1. https://doi.org/10.6028/NIST.CSWP.39-upd1*\n`

  return sanitiseAscii(md)
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export const HybridTransitionPlanner: React.FC<{ hideHeader?: boolean }> = ({
  hideHeader = false,
}) => {
  const addExecutiveDocument = useModuleStore((s) => s.addExecutiveDocument)

  // Read half of WS6's autosave: ArtifactBuilder now writes a draft on every
  // edit, so without this the draft is written and never read back. The type
  // is unique to this tool, so no `scope` is needed.
  const savedFormData =
    useSavedArtifactInputs<Record<string, Record<string, string | string[]>>>('hybrid-transition')

  const sections = useMemo(() => SECTIONS, [])

  const handleExport = useCallback(
    (data: Record<string, Record<string, string | string[]>>) => {
      const protocol = (data.inventory?.protocol as string) || 'TLS 1.3'
      const markdown = markSampleReport(data, renderHybridTransitionMarkdown(data))
      addExecutiveDocument({
        id: `hybrid-transition-${Date.now()}`,
        moduleId: 'crypto-mgmt-modernization',
        type: 'hybrid-transition',
        title: `Hybrid Transition Plan - ${protocol}`,
        data: markdown,
        // Persist the raw form so the draft is restorable on remount.
        inputs: data,
        createdAt: Date.now(),
      })
    },
    [addExecutiveDocument]
  )

  return (
    <div className="space-y-6">
      {!hideHeader && (
        <div className="glass-panel p-4 border-l-4 border-status-info flex items-start gap-3">
          <GitBranch size={20} className="text-status-info mt-0.5 shrink-0" />
          <div>
            <h2 className="type-section-title">Hybrid Algorithm Transition Planner</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Hub planning worksheet with references to NIST CSWP 39 Section 3.2.4 — Hybrid
              Cryptographic Algorithms. It suggests a target and produces an editable planning
              draft, not a complete delivery plan. Risks and validation fields start with generic
              hybrid examples; review and replace them for the target and protocol you are
              considering.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="glass-panel p-3 flex items-start gap-2">
          <GitBranch size={16} className="text-primary shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Traditional</p>
            <p className="text-muted-foreground">
              Today: RSA, ECDSA, ECDH - quantum-vulnerable under Shor.
            </p>
          </div>
        </div>
        <div className="glass-panel p-3 flex items-start gap-2">
          <ArrowRight size={16} className="text-status-info shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Hybrid (Traditional + PQC)</p>
            <p className="text-muted-foreground">
              Transition step: classical and PQC together while PQC confidence builds.
            </p>
          </div>
        </div>
        <div className="glass-panel p-3 flex items-start gap-2">
          <ShieldCheck size={16} className="text-status-success shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">Pure PQC</p>
            <p className="text-muted-foreground">
              End-state: FIPS 203 / 204 / 205 standalone, with hybrid-PQC+PQC as a sibling option.
            </p>
          </div>
        </div>
      </div>

      <ArtifactBuilder
        guidedPlan
        sampleFill={HYBRID_TRANSITION_SAMPLE}
        title="Hybrid Algorithm Transition Plan"
        layout="steps"
        description="Fill in the inventory and constraint sections, then preview the recommended pathway."
        sections={sections}
        initialData={savedFormData}
        onExport={handleExport}
        exportFilename="hybrid-transition-plan"
        renderPreview={renderHybridTransitionMarkdown}
        exportFormats={['markdown', 'pdf']}
      />
    </div>
  )
}
