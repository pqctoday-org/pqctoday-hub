// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const AICryptoAttackSurfaceDiagram: FC = () => (
  <TrustBoundaryMap
    title="AI vs Quantum Attack Surfaces & Trust Boundaries"
    description="Switch views to inspect where AI adds near-term operational risk versus where a future CRQC attacks algebraic hardness. Click any node for evidence boundaries."
    variantLabel="Attack-surface view"
    variants={[
      {
        id: 'layers',
        label: '5-Layer Threat Split',
        summary:
          'In evidence reviewed through 2026-12-05, AI accelerates secret theft, library bug finding, and lab side-channel analysis, while FIPS 203–205 math remains unbroken.',
        zones: [
          {
            id: 'near-term-ai',
            label: 'Near-Term AI Delta',
            sublabel: 'Operational today',
            kind: 'untrusted',
            nodes: [
              {
                id: 'secrets',
                label: 'Keys & Secrets in Software',
                badge: 'Observed',
                tone: 'critical',
                sublabel: 'Repos, CI/CD, logs, endpoints',
                detail:
                  'AI accelerates lures, local file enumeration, and credential harvesting (including model-prompting malware such as PROMPTSTEAL).',
                risk: 'Steals usable keys directly without breaking any cryptographic math.',
              },
              {
                id: 'code-flaws',
                label: 'Library & Protocol Bugs',
                badge: 'Demonstrated',
                tone: 'high',
                sublabel: 'C/C++ CVEs & build defects',
                detail:
                  'AI-assisted scanning found real 2026 CVEs (wolfSSL CVE-2026-5194, OpenSSL CVE-2026-45445); maintainer triage and fleet patching are the rate limiter.',
                risk: 'Implementation flaws break PQC-enabled builds even when the math is sound.',
              },
            ],
          },
          {
            id: 'physical-control',
            label: 'Bounded / Control-Plane',
            sublabel: 'Requires access or IAM',
            kind: 'boundary',
            nodes: [
              {
                id: 'dl-sca',
                label: 'Deep-Learning Side Channels',
                badge: 'Physical lab',
                tone: 'warn',
                sublabel: 'Profiled & non-profiled traces',
                detail:
                  'DL-SCA automates trace alignment and higher-order combination on power/EM traces.',
                risk: 'Physically bounded: requires physical or co-located trace capture, not remote network access.',
              },
              {
                id: 'control-plane',
                label: 'KMS / HSM Control Plane',
                badge: 'IAM & Policy',
                tone: 'high',
                sublabel: 'Sessions, wrapping, dual control',
                detail:
                  'Attackers target IAM sessions, over-broad workload tokens, key-policy mutation, and backup/restore abuse before attempting crypto extraction.',
                risk: 'Authorized API calls sign or decrypt data while the HSM hardware boundary stays intact.',
              },
            ],
          },
          {
            id: 'algebraic',
            label: 'Algebraic Hardness',
            sublabel: 'CRQC vs AI math bounds',
            kind: 'protected',
            nodes: [
              {
                id: 'classical-shor',
                label: 'RSA / ECDSA / ECDH',
                badge: 'CRQC Target',
                tone: 'critical',
                sublabel: "Shor's algorithm",
                detail:
                  'A future fault-tolerant CRQC targets classical public-key algebra regardless of software hygiene.',
                risk: 'Long-lived confidentiality faces Harvest Now, Decrypt Later today.',
              },
              {
                id: 'fips-pqc',
                label: 'FIPS 203–205 (ML-KEM / ML-DSA / SLH-DSA)',
                badge: 'Unbroken',
                tone: 'ok',
                sublabel: 'Dense full-round parameters',
                detail:
                  'Reduced-round, sparse-secret, and asymptotic benchmarks do not break full standardized FIPS 203–205 parameters.',
                risk: 'Keep migrating to FIPS 203–205 while hardening secrets, code, and control planes.',
              },
            ],
          },
        ],
        flows: [
          {
            id: 'f-rubric',
            fromLabel: 'Evidence Rubric',
            toLabel: 'Independent Replication',
            label: 'Discovery → Reproduction → Patch → Exploitation → Independent Replication',
            tone: 'info',
          },
        ],
      },
      {
        id: 'sca',
        label: 'Profiled vs Non-Profiled SCA',
        summary:
          'Deep learning improves trace processing, but both profiled and non-profiled DL-SCA remain physically bounded by local trace capture.',
        zones: [
          {
            id: 'profiling-lab',
            label: 'Profiling Stage (Profiled Only)',
            sublabel: 'Identical clone device',
            kind: 'untrusted',
            nodes: [
              {
                id: 'clone',
                label: 'Controlled Profiling Device(s)',
                badge: 'Required for Profiled',
                tone: 'warn',
                sublabel: 'Known keys + lab oscilloscope',
                detail:
                  'Attacker trains a CNN/MLP on labeled power or EM traces from an identical open device before attacking the target.',
                risk: 'Non-profiled DL-SCA drops the clone device, but still needs target trace capture.',
              },
            ],
          },
          {
            id: 'physical-gap',
            label: 'Physical Proximity Barrier',
            sublabel: 'Power / EM probe or co-location',
            kind: 'boundary',
            nodes: [
              {
                id: 'traces',
                label: 'Target Trace Capture',
                badge: 'Hard prerequisite',
                tone: 'high',
                sublabel: 'Not a remote internet attack',
                detail:
                  'Capturing clean power or electromagnetic traces requires physical access or shared-hardware co-location.',
                risk: 'Distinguish lab evaluation threats (EUCC AVA_VAN, TVLA) from remote network exposure.',
              },
            ],
          },
          {
            id: 'target-hw',
            label: 'Target Cryptographic Device',
            sublabel: 'Countermeasures inside boundary',
            kind: 'protected',
            nodes: [
              {
                id: 'masking',
                label: 'Masking, Constant-Time & Shuffling',
                badge: 'Defense',
                tone: 'ok',
                sublabel: 'Attack-based evaluation',
                detail:
                  'Verify vendor side-channel reports for masking order, trace counts, and jitter/constant-time verification.',
              },
            ],
          },
        ],
      },
      {
        id: 'control-plane-view',
        label: 'KMS / HSM Control-Plane Bypass',
        summary:
          'Production key-management compromises target identity, policy, and backup APIs rather than extracting keys from tamper-resistant silicon.',
        zones: [
          {
            id: 'iam-plane',
            label: 'Identity & Workload Plane',
            kind: 'untrusted',
            nodes: [
              {
                id: 'iam-session',
                label: 'Stolen IAM Session / Broad Token',
                badge: 'Entry',
                tone: 'critical',
                detail:
                  'Over-scoped workload identities invoke decrypt/sign without touching raw keys.',
                risk: 'Enforce short-lived OIDC tokens and least-privilege key policies.',
              },
            ],
          },
          {
            id: 'mgmt-plane',
            label: 'KMS / HSM Management Plane',
            kind: 'boundary',
            nodes: [
              {
                id: 'policy-mut',
                label: 'Policy Mutation & Backup Abuse',
                badge: 'Control plane',
                tone: 'high',
                detail:
                  'Missing wrapping-key separation, bypassed dual control, or unverified audit logs let attackers re-wrap or authorize misuse.',
                risk: 'Require dual control (quorum) for policy changes, wrapping-key rules, and restores.',
              },
            ],
          },
          {
            id: 'hsm-boundary',
            label: 'HSM Hardware Boundary',
            kind: 'protected',
            nodes: [
              {
                id: 'hsm-keys',
                label: 'Non-Exportable PQC / Classical Keys',
                badge: 'Intact math',
                tone: 'ok',
                detail:
                  'Hardware protection prevents raw key extraction, but still obeys authenticated management-plane instructions.',
              },
            ],
          },
        ],
      },
    ]}
    source="AICryptoAttacks lesson evidence baseline (as of 2026-12-05)"
  />
)
