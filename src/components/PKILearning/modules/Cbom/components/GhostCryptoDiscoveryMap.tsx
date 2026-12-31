// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const GhostCryptoDiscoveryMap: FC = () => (
  <TrustBoundaryMap
    title="Five-Layer Discovery Map: Eliminating Ghost Crypto"
    description="No single scanner sees every algorithm, key, or certificate. Coverage is the union of five layers feeding a queryable CBOM. Click any node to inspect what it catches and what it misses."
    zones={[
      {
        id: 'unmanaged-surfaces',
        title: 'Discovery Layers (What Each Scanner Sees)',
        kind: 'untrusted',
        badge: 'Each layer has blind spots',
        nodes: [
          {
            id: 'source',
            label: '1. Source Code',
            sublabel: 'sonar-cryptography, CBOMkit, Quantum Safe Explorer',
            tone: 'info',
            detail:
              'Finds direct API calls and hardcoded algorithms in first-party repositories. Blind to third-party binaries, runtime TLS negotiation, and cloud-managed keys.',
          },
          {
            id: 'binary',
            label: '2. Binary & Container',
            sublabel: 'CBOMkit-theia + binary analysis',
            tone: 'info',
            detail:
              'Extracts certificates, keys, secrets, and TLS configs from images and filesystems; dedicated binary analysis is needed for statically linked or vendored crypto libraries missed by SBOMs.',
          },
          {
            id: 'network',
            label: '3. Network & Traffic',
            sublabel: 'Passive PCAP + active TLS probes',
            tone: 'warn',
            detail:
              'Passive TLS 1.3 capture reveals key-exchange groups (such as X25519MLKEM768) but cannot read encrypted certificates or CertificateVerify; pair with active handshakes or CLM exports.',
          },
          {
            id: 'infra',
            label: '4. Infrastructure & Runtime',
            sublabel: 'HSM/KMS, CLM, Certificate Transparency',
            tone: 'high',
            detail:
              'Surfaces live keys, managed certificates, and public-domain CT logs from existing tools (Venafi/CyberArk, Keyfactor, DigiCert, Qualys/Tenable/Rapid7) before deploying net-new agents.',
          },
          {
            id: 'cloud',
            label: '5. Cloud APIs & CSPM',
            sublabel: 'Cloud KMS, Cert APIs, CSPM',
            tone: 'warn',
            detail:
              'Covers provider-managed cryptography where there is no host to scan; visibility depends on cloud control-plane APIs and shared-responsibility boundaries.',
          },
        ],
      },
      {
        id: 'cbom-registry',
        title: 'Unified Queryable CBOM (Phase 2 Inventory)',
        kind: 'protected',
        badge: 'Coverage = Union',
        nodes: [
          {
            id: 'six-field',
            label: 'Six-Field Starter Record',
            sublabel: 'Asset · Algorithm/Size · Data/HNDL · Owner · Endpoint · Vendor',
            tone: 'ok',
            detail:
              'Captures enough context per instance to rank Harvest Now, Decrypt Later urgency without stalling on a full catalogue.',
          },
          {
            id: 'cyclonedx',
            label: 'CycloneDX 1.7 (ECMA-424)',
            sublabel: 'Native crypto assets + Cryptography Registry',
            tone: 'ok',
            detail:
              'Released specification with a dedicated cryptographic-asset model; correlate multi-tool findings for the same asymmetric key using SPKI SHA-256 fingerprints.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'union-feed',
        from: '5 Discovery Layers',
        to: 'Unified CBOM',
        label: 'Deduplicate by SPKI fingerprint → feed Phase 3 risk ranking',
        tone: 'ok',
      },
    ]}
    source="OWASP CycloneDX 1.7 (ECMA-424), EO 14412 / OMB M-26-15, EU NIS Cooperation Group PQC Roadmap v1.1"
  />
)
