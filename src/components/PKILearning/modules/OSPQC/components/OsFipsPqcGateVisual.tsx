// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { DecisionGateTree } from '@/components/grammar'

export const OsFipsPqcGateVisual: FC = () => (
  <DecisionGateTree
    title="OS FIPS Mode (fips=1) vs PQC Enablement Decision Gate"
    description="Select a deployment profile to trace whether ML-KEM / ML-DSA will actually run when OS-wide FIPS mode is turned on."
    scenarioLabel="OS & provider profile"
    gates={[
      { id: 'fips', number: 1, question: 'Is OS FIPS mode enabled?' },
      { id: 'provider', number: 2, question: 'Does the FIPS provider list ML-KEM / ML-DSA?' },
      { id: 'linking', number: 3, question: 'Does the app obey OS crypto policy?' },
    ]}
    scenarios={[
      {
        id: 'legacy-fips',
        label: 'Legacy OS FIPS Module + fips=1',
        answers: [
          { gateId: 'fips', answer: 'Yes (fips=1)', tone: 'warn' },
          { gateId: 'provider', answer: 'No (classical-only cert)', tone: 'critical' },
          { gateId: 'linking', answer: 'Yes (system OpenSSL / CNG)', tone: 'info' },
        ],
        verdict: 'PQC Blocked by FIPS Policy',
        verdictTone: 'critical',
        explanation:
          'Enabling strict OS FIPS mode disables unapproved algorithms, blocking X25519MLKEM768 and ML-DSA until the OS ships a PQC-validated FIPS provider.',
      },
      {
        id: 'pqc-fips',
        label: 'PQC-Validated FIPS Provider (e.g. OpenSSL 3.5.9 / AWS-LC 4)',
        answers: [
          { gateId: 'fips', answer: 'Yes (fips=1)', tone: 'ok' },
          { gateId: 'provider', answer: 'Yes (ML-KEM / ML-DSA approved)', tone: 'ok' },
          { gateId: 'linking', answer: 'Yes (uses validated provider)', tone: 'ok' },
        ],
        verdict: 'Both FIPS & PQC Active',
        verdictTone: 'ok',
        explanation:
          'Verify the exact module version, operating environment, and approved-mode configuration match the active CMVP certificate (e.g. OpenSSL FIPS Provider 3.5.9 #5586 or AWS-LC 4.0.0 #5595).',
      },
      {
        id: 'bundled-app',
        label: 'Statically Bundled Runtime (Go / Rustls / BoringSSL)',
        answers: [
          { gateId: 'fips', answer: 'Yes (fips=1)', tone: 'warn' },
          { gateId: 'provider', answer: 'Bypassed', tone: 'warn' },
          { gateId: 'linking', answer: 'No (bundled TLS library)', tone: 'high' },
        ],
        verdict: 'Ignores OS Policy — Audit App Directly',
        verdictTone: 'high',
        explanation:
          'Apps that bundle their own crypto library ignore update-crypto-policies and openssl.cnf; configure and verify their TLS groups and FIPS build flags independently.',
      },
      {
        id: 'non-fips',
        label: 'Default OS Policy (RHEL 10.1 / Ubuntu 26.04, Non-FIPS)',
        answers: [
          { gateId: 'fips', answer: 'No (standard policy)', tone: 'info' },
          { gateId: 'provider', answer: 'Default provider (ML-KEM on)', tone: 'ok' },
          { gateId: 'linking', answer: 'Yes (system TLS)', tone: 'ok' },
        ],
        verdict: 'Hybrid PQC Active (Non-FIPS)',
        verdictTone: 'info',
        explanation:
          'Hybrid TLS key exchange (X25519MLKEM768) is active by default for system-linked clients and servers; verify live negotiation against peers.',
      },
    ]}
    source="NIST CMVP certificates (#5586, #5595), RHEL 10.1 / Ubuntu 26.04 OS crypto-policy documentation"
  />
)
