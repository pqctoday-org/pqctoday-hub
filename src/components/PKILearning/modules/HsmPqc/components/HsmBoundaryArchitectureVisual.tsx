// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const HsmBoundaryArchitectureVisual: FC = () => (
  <TrustBoundaryMap
    title="HSM Integration & Cryptographic Security Boundary"
    description="Applications invoke PQC operations through host-side PKCS#11 v3.2 libraries, while private keys and algorithm execution remain inside the tamper-resistant HSM boundary. Click any layer to inspect its role."
    zones={[
      {
        id: 'host-boundary',
        title: 'Host & Integration Stack (Outside HSM Boundary)',
        kind: 'untrusted',
        badge: 'Software / OS trust domain',
        nodes: [
          {
            id: 'app',
            label: 'Application Workload',
            sublabel: 'TLS Server, CA, Key Manager',
            tone: 'info',
            detail:
              'Initiates signing, encapsulation, decapsulation, or key-wrap requests using object handles rather than raw private key material.',
          },
          {
            id: 'pkcs11',
            label: 'PKCS#11 API (v3.2)',
            sublabel: 'CKM_ML_KEM · CKM_ML_DSA · CKM_SLH_DSA',
            tone: 'info',
            detail:
              'Standardized C interface adding PQC mechanisms (C_EncapsulateKey / C_DecapsulateKey and ML-DSA / SLH-DSA signing) so workloads stay decoupled from vendor internals.',
          },
          {
            id: 'provider',
            label: 'Vendor Provider Library',
            sublabel: 'Client SDK / network transport',
            tone: 'warn',
            detail:
              'Serializes PKCS#11 calls over PCIe or authenticated TLS channels to the HSM partition; must match the HSM firmware generation to expose PQC mechanisms.',
          },
        ],
      },
      {
        id: 'hsm-boundary',
        title: 'Validated HSM Security Boundary (FIPS 140-3 Level 3/4)',
        kind: 'protected',
        badge: 'Keys never leave boundary',
        nodes: [
          {
            id: 'firmware',
            label: 'HSM Firmware Engine',
            sublabel: 'Validated PQC algorithm implementation',
            tone: 'ok',
            detail:
              'Executes ML-KEM, ML-DSA, SLH-DSA, and stateful hash-based signing inside the certified module boundary; firmware version must appear on the active CMVP certificate.',
          },
          {
            id: 'hardware',
            label: 'Crypto Accelerator + DRBG + Tamper Mesh',
            sublabel: 'Non-exportable keys · zeroize on tamper',
            tone: 'ok',
            detail:
              'Hardware entropy source and approved DRBG seed key generation; physical/logical separation and tamper-response zeroization protect non-exportable private keys.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'host-to-hsm',
        from: 'Host PKCS#11 v3.2 / Vendor Library',
        to: 'HSM Security Boundary',
        label: 'Authenticated session + key handles only (no raw private key export)',
        tone: 'ok',
      },
    ]}
    source="OASIS PKCS#11 v3.2, NIST FIPS 140-3, NIST SP 800-208"
  />
)
