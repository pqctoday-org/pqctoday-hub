// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const CryptoApiDispatchMap: FC = () => (
  <TrustBoundaryMap
    title="Cross-Platform Crypto API & Provider Dispatch Stack"
    description="Applications call an API abstraction; pluggable providers route PQC calls either to software libraries or across the hardware boundary into an HSM. Click any node to inspect."
    zones={[
      {
        id: 'app-api-layer',
        title: 'Application & Cryptographic API Layer',
        kind: 'untrusted',
        badge: 'Caller & provider dispatch',
        nodes: [
          {
            id: 'jca',
            label: 'JCA / JCE (Java)',
            sublabel: 'Pluggable Provider model (1997)',
            tone: 'info',
            detail:
              'Java apps request algorithms by standard name (e.g. ML-KEM / ML-DSA in JDK 24+ or Bouncy Castle) without hardcoding provider internals.',
          },
          {
            id: 'openssl',
            label: 'OpenSSL EVP (v3.x Providers)',
            sublabel: 'default · fips · oqsprovider',
            tone: 'info',
            detail:
              'EVP abstracts over loadable v3.x providers; OpenSSL 3.5+ adds native ML-KEM, ML-DSA, and SLH-DSA without third-party patches.',
          },
          {
            id: 'cng',
            label: 'Windows CNG',
            sublabel: 'Algorithm + Key Storage Providers',
            tone: 'info',
            detail:
              'Separates algorithm providers from key storage providers (KSP), enabling OS-managed key isolation and PQC rollout via Windows updates.',
          },
          {
            id: 'pkcs11',
            label: 'PKCS#11 (v3.2)',
            sublabel: 'Vendor-neutral HSM C interface',
            tone: 'warn',
            detail:
              'Standardizes hardware token access with v3.2 PQC mechanisms (C_EncapsulateKey / C_DecapsulateKey, ML-DSA, SLH-DSA).',
          },
        ],
      },
      {
        id: 'execution-layer',
        title: 'Execution & Key-Protection Boundary',
        kind: 'protected',
        badge: 'Where keys & math live',
        nodes: [
          {
            id: 'sw-provider',
            label: 'Software / FIPS Provider',
            sublabel: 'Host memory · optional CMVP FIPS boundary',
            tone: 'warn',
            detail:
              'Executes PQC in host RAM (e.g. OpenSSL FIPS 3.5, AWS-LC, Bouncy Castle); keys remain in process memory unless backed by a hardware provider.',
          },
          {
            id: 'hsm-provider',
            label: 'HSM / Hardware KSP',
            sublabel: 'Non-exportable keys · tamper-resistant',
            tone: 'ok',
            detail:
              'Private keys stay inside the HSM boundary; callers pass handles through PKCS#11 v3.2 or CNG KSP without ever reading raw key bytes.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'api-dispatch',
        from: 'JCA / EVP / CNG / PKCS#11',
        to: 'Software or Hardware Provider',
        label: 'Swap algorithms or providers via config instead of rewriting application logic',
        tone: 'ok',
      },
    ]}
    source="OASIS PKCS#11 v3.2, OpenSSL 3.5 Provider Architecture, Java JCA, Microsoft CNG"
  />
)
