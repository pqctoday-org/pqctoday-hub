// SPDX-License-Identifier: AGPL-3.0-only
/**
 * System profiles and layered defensive controls for Workshop Step 5 (Defense Planner).
 * Cross-links verified live /learn/* routes, including Custody Key Threats & Controls (LM-083).
 */
import type { SourceClaimId } from './sourceClaims'

export interface DefenceLayerOption {
  readonly id: string
  readonly layer: string
  readonly controlLabel: string
  readonly addressesDelta: string
  readonly residualRisk: string
  readonly relatedLink?: { readonly label: string; readonly to: string }
  readonly furtherReadingLink?: { readonly label: string; readonly to: string }
  readonly claimId: SourceClaimId
}

export interface SystemProfile {
  readonly id: 'wallet-backend' | 'cloud-kms-app' | 'firmware-signer'
  readonly name: string
  readonly summary: string
  readonly recommendedOptionIds: readonly string[]
  readonly baselineRiskNote: string
}

export const DEFENCE_OPTIONS: readonly DefenceLayerOption[] = [
  {
    id: 'push-protection-oidc',
    layer: 'Keys & Secrets in Software',
    controlLabel: 'Push protection + short-lived OIDC workload identity',
    addressesDelta:
      'Blocks the secrets it detects before the push. Short-lived OIDC tokens replace the long-lived CI tokens that infostealers and LLM-driven searches look for.',
    residualRisk:
      'Developer workstations still require endpoint hardening and immediate revocation playbooks; AI-agent wallet scoping is covered in Custody Key Threats & Controls (LM-083).',
    relatedLink: {
      label: 'Secrets Management & PQC (LM-022)',
      to: '/learn/secrets-management-pqc',
    },
    furtherReadingLink: {
      label: 'Custody Key Threats & Controls (LM-083)',
      to: '/learn/custody-threats-controls',
    },
    claimId: 'AI-7.2',
  },
  {
    id: 'hitl-review-patching',
    layer: 'Code & Cryptographic Libraries',
    controlLabel: 'Human-in-the-loop crypto review + fast crypto library patch SLA and capacity',
    addressesDelta:
      'Mitigates AI-assisted code regression and closes high-volume AI-discovered library bugs (e.g., wolfSSL CVE-2026-5194 in builds with EdDSA or ML-DSA enabled, OpenSSL CVE-2026-45445). Project Glasswing reports two weeks on average to patch a high- or critical-severity bug found by Mythos Preview, with maintainers capacity-constrained (AI-3.5).',
    residualRisk:
      'Direct FIPS API callers (e.g. wc_ecc_verify_hash) still require call-site audits; automated LLM code review alone shows 9.96%–24.80% regression rates.',
    relatedLink: {
      label: 'Software Supply Chain PQC (LM-078)',
      to: '/learn/software-supply-chain-pqc',
    },
    claimId: 'AI-7.3',
  },
  {
    id: 'formal-verification-bounds',
    layer: 'Code Assurance & Memory Safety',
    controlLabel: 'Formally verified PQC core + binary SCA verification',
    addressesDelta:
      'Eliminates panics and spec mismatches in the verified subset (e.g. libcrux via hax/F*/Z3).',
    residualRisk:
      'Compiled binaries and stack/heap zeroization remain outside the proof boundary unless separately verified. AI-written Lean 4 proofs can be kernel-checked for mathematical theorems (AI-7.8), but whether a formal statement matches the claim it formalizes still needs human review.',
    relatedLink: {
      label: 'PQC Implementation Security (LM-081)',
      to: '/learn/pqc-implementation-security',
    },
    claimId: 'AI-7.5',
  },
  {
    id: 'attack-based-sca',
    layer: 'Side-Channel Evaluation',
    controlLabel: 'Higher-order masking + fresh randomness + attack-based SCA / EUCC AVA_VAN',
    addressesDelta:
      'Addresses profiled DL-SCA (e.g., B2A leakage in masked Kyber-768) where TVLA or FIPS 140-3 SP 800-140F alone prescribes no metric.',
    residualRisk:
      'Physical or co-located access with sufficient traces remains an evaluation assumption to bound via physical security and ephemeral keys.',
    relatedLink: {
      label: 'PQC Implementation Security (LM-081)',
      to: '/learn/pqc-implementation-security',
    },
    claimId: 'AI-4.7',
  },
  {
    id: 'hsm-immutable-policy',
    layer: 'KMS & HSM Governance',
    controlLabel:
      'Non-extractable HSM templates + separated IAM policy admin + tamper-evident audit logs',
    addressesDelta:
      'Blocks PKCS #11 wrap-export tricks and IAM policy mutation by compromised workload identities.',
    residualRisk:
      'An HSM still executes operations requested by a legitimately stolen authorized caller identity; pair with dual control and anomaly detection. Check what each product logs: Azure Cloud HSM signs each batch of HsmOperations audit records, while Azure Key Vault Managed HSM is a separate product.',
    relatedLink: { label: 'HSM & PQC Operations (LM-015)', to: '/learn/hsm-pqc' },
    claimId: 'AI-5.3',
  },
  {
    id: 'cbom-crypto-agility',
    layer: 'Crypto Agility & Deadlines',
    controlLabel: 'CBOM library tracking + NIST IR 8547 / CNSA 2.0 (2027–2031) deadline execution',
    addressesDelta:
      'Enables rapid library and algorithm swapping when new CVEs or mathematical results arrive while keeping PQC migration on schedule (CNSA 2.0: new NSS acquisitions by 1 Jan 2027, phase-out by 31 Dec 2030, use mandated by 31 Dec 2031).',
    residualRisk:
      'Uninventoried embedded or vendor-bundled crypto libraries delay emergency patching during CVE response.',
    relatedLink: { label: 'Cryptography Bill of Materials (LM-060)', to: '/learn/cbom' },
    claimId: 'AI-7.6',
  },
  {
    id: 'pqc-level-and-hybrids',
    layer: 'Algorithm Selection & Hybrids',
    controlLabel: 'Highest supportable PQC security level + hybrids on different foundations',
    addressesDelta:
      'Hedges against future improvements to quantum algorithms for structured lattices (AI-6.8) and against undisclosed weaknesses in deployed cryptography (AI-6.9), without pausing PQC migration.',
    residualRisk:
      'Higher security levels and hybrid combiners increase key and signature sizes, handshake latency and protocol complexity, and need interoperability testing.',
    relatedLink: { label: 'Quantum Threats (LM-002)', to: '/learn/quantum-threats' },
    claimId: 'AI-7.7',
  },
  {
    id: 'open-weight-parity-planning',
    layer: 'Open-Weight Parity Planning',
    controlLabel: 'Assume ~4–7 month open-weight parity',
    addressesDelta:
      'Do not rely for long on closed models refusing harmful requests: plan patch capacity, inventory and exposure as if attackers gain frontier-level cyber tools within months (AI-1.3).',
    residualRisk:
      'A planning assumption, not a measured guarantee: AISI says the lag does not predict whether open-weight models will match the most recent frontier jumps. It does not remove the patch-capacity bottleneck (AI-3.5).',
    relatedLink: {
      label: 'Software Supply Chain PQC (LM-078)',
      to: '/learn/software-supply-chain-pqc',
    },
    claimId: 'AI-7.9',
  },
] as const

export const SYSTEM_PROFILES: readonly SystemProfile[] = [
  {
    id: 'wallet-backend',
    name: '1. Digital-Asset Wallet Signing Backend',
    summary:
      'Developer workstations, CI pipelines, and internal signing services protecting high-value multi-chain hot/warm wallets.',
    recommendedOptionIds: [
      'push-protection-oidc',
      'hitl-review-patching',
      'hsm-immutable-policy',
      'cbom-crypto-agility',
      'pqc-level-and-hybrids',
      'open-weight-parity-planning',
    ],
    baselineRiskNote:
      'Highest near-term exposure in reviewed telemetry: social engineering, developer endpoint infostealers, internal tooling pivots, and on-chain authorization persistence.',
  },
  {
    id: 'cloud-kms-app',
    name: '2. Cloud KMS Envelope-Encryption Service',
    summary:
      'Cloud-native APIs using KMS/Managed HSM wrapping keys, OIDC CI runners, and hybrid PQC TLS libraries.',
    recommendedOptionIds: [
      'push-protection-oidc',
      'hitl-review-patching',
      'hsm-immutable-policy',
      'cbom-crypto-agility',
      'pqc-level-and-hybrids',
      'open-weight-parity-planning',
    ],
    baselineRiskNote:
      'Primary risks are OIDC/IAM escalation from leaked CI/developer secrets, broad KMS key policies, and unpatched TLS/crypto libraries.',
  },
  {
    id: 'firmware-signer',
    name: '3. Embedded PQC Firmware Signer & Verifier',
    summary:
      'Long-lived embedded devices that verify ML-DSA firmware signatures and run masked ML-KEM decapsulation, alongside an HSM build-signing root.',
    recommendedOptionIds: [
      'hitl-review-patching',
      'formal-verification-bounds',
      'attack-based-sca',
      'hsm-immutable-policy',
      'cbom-crypto-agility',
      'pqc-level-and-hybrids',
      'open-weight-parity-planning',
    ],
    baselineRiskNote:
      'Must pair non-exportable HSM signing roots with target code whose secret-key operations are constant-time or masked and are evaluated beyond standard SP 800-140F baselines.',
  },
] as const
