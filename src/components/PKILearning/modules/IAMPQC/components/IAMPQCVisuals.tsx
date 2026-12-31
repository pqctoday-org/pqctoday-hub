// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceMessage,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { DIRECTORY_SERVICES, ZERO_TRUST_LAYERS } from '../data/iamConstants'

function buildZeroTrustZones(): TrustBoundaryZone[] {
  const byId = (id: string) => ZERO_TRUST_LAYERS.find((l) => l.id === id)
  const device = byId('device-trust')
  const session = byId('session-management')
  const identity = byId('identity-verification')
  const authz = byId('authorization')
  const audit = byId('audit')

  return [
    {
      id: 'zt-endpoint',
      label: 'Endpoint & Hardware Attestation',
      sublabel: device?.pillar ? `${device.pillar} Pillar` : 'Device Pillar',
      badge: 'Long lead time',
      kind: 'external',
      nodes: [
        {
          id: 'zt-device-node',
          label: device?.name ?? 'Device Trust / Attestation',
          sublabel: device?.currentCrypto ?? 'TPM 2.0 RSA/ECC endorsement & attestation keys',
          badge: `${device?.migrationComplexity ?? 'high'} complexity`,
          tone: 'warn',
          detail:
            device?.pqcApproach ??
            'TCG TPM 2.0 v1.85 ML-KEM/ML-DSA or interim hybrid device certs.',
          risk: device?.description,
        },
      ],
    },
    {
      id: 'zt-transport',
      label: 'Transport Channel',
      sublabel: session?.pillar ? `${session.pillar} Pillar` : 'Network Pillar',
      badge: 'HNDL priority',
      kind: 'boundary',
      nodes: [
        {
          id: 'zt-session-node',
          label: session?.name ?? 'Session Management',
          sublabel: session?.currentCrypto ?? 'TLS 1.3 ECDH P-256 / X25519',
          badge: 'Hybrid TLS 1.3',
          tone: 'info',
          detail: session?.pqcApproach ?? 'Hybrid TLS 1.3 with ML-KEM-768 + X25519 on every hop.',
          risk: session?.description,
        },
      ],
    },
    {
      id: 'zt-idp-pep',
      label: 'IdP & Policy Enforcement Point',
      sublabel: 'Identity & SecSoftware Pillars',
      badge: 'Forgery defense',
      kind: 'protected',
      nodes: [
        {
          id: 'zt-identity-node',
          label: identity?.name ?? 'Identity Verification',
          sublabel: identity?.currentCrypto ?? 'RSA-2048 / ECDSA P-256 (JWT, SAML, X.509)',
          badge: 'ML-DSA-65 target',
          tone: 'critical',
          detail: identity?.pqcApproach ?? 'ML-DSA-65 identity assertions and PQC-capable IdP.',
          risk: identity?.description,
        },
        {
          id: 'zt-authz-node',
          label: authz?.name ?? 'Authorization / Policy Enforcement',
          sublabel: authz?.currentCrypto ?? 'Signed policy tokens & HMAC gateway checks',
          badge: 'ML-DSA-44 / HMAC',
          tone: 'ok',
          detail:
            authz?.pqcApproach ??
            'ML-DSA-44 for public-key policy tokens; HMAC-SHA256 already quantum-safe.',
          risk: authz?.description,
        },
      ],
    },
    {
      id: 'zt-audit',
      label: 'Tamper-Evident Audit Anchoring',
      sublabel: audit?.pillar ? `${audit.pillar} Pillar` : 'Data Pillar',
      badge: 'Non-repudiation',
      kind: 'protected',
      nodes: [
        {
          id: 'zt-audit-node',
          label: audit?.name ?? 'Audit Log Integrity',
          sublabel: audit?.currentCrypto ?? 'RSA-2048 / ECDSA P-256 log signing; HMAC chains',
          badge: 'SLH-DSA / ML-DSA',
          tone: 'ok',
          detail:
            audit?.pqcApproach ??
            'SLH-DSA or ML-DSA periodic root anchoring; 256-bit HMAC chains for integrity.',
          risk: audit?.description,
        },
      ],
    },
  ]
}

const KERBEROS_ACTORS: ProtocolSequenceActor[] = [
  { id: 'client', label: 'Kerberos Client', sublabel: 'Smart card / cert logon', tone: 'info' },
  {
    id: 'kdc',
    label: 'Active Directory KDC (AS)',
    sublabel: 'Holds KRBTGT long-term key',
    tone: 'neutral',
  },
  { id: 'recorder', label: 'Network Recorder', sublabel: 'Captures PKINIT exchange', tone: 'warn' },
]

function buildKerberosPkinitMessages(): ProtocolSequenceMessage[] {
  const ad = DIRECTORY_SERVICES.find((d) => d.id === 'active-directory')
  const keyExchange =
    ad?.keyExchangeAlgorithm ??
    'PKINIT (RFC 4556): certificate signature plus Diffie-Hellman or RSA key delivery'

  return [
    {
      id: 'krb-as-req',
      from: 'client',
      to: 'kdc',
      label: 'PKINIT AS-REQ (X.509 certificate signature + DH / RSA parameters)',
      sublabel: keyExchange,
      badge: 'RFC 4556',
      tone: 'info',
      rfcRef: 'RFC 4556',
      detail:
        'Client authenticates with a certificate signed by a domain-trusted CA and negotiates key delivery via Diffie-Hellman or RSA encryption.',
    },
    {
      id: 'krb-as-rep',
      from: 'kdc',
      to: 'client',
      label: 'PKINIT AS-REP: AS reply key (DH/RSA) wraps TGT session key',
      sublabel:
        'AS reply key protects this single login reply; TGT itself is encrypted under the KRBTGT long-term key (AES-256)',
      badge: '3 distinct keys',
      tone: 'warn',
      warning: 'PKINIT DH / RSA key delivery is quantum-exposed per login exchange',
      detail:
        'Keep the three keys separate: (1) PKINIT AS reply key protects one AS-REP, (2) TGT session key is carried inside that reply for that client, and (3) KRBTGT long-term key stays on the KDC and encrypts every TGT.',
    },
    {
      id: 'krb-capture',
      from: 'kdc',
      to: 'recorder',
      label: 'Passive capture of PKINIT exchange & subsequent service traffic',
      sublabel:
        'A future CRQC breaking DH or RSA recovers that single client’s AS reply key → TGT session key',
      phaseDivider: 'Scope of a broken PKINIT exchange',
      badge: 'One client only',
      tone: 'critical',
      warning:
        '10-hour default TGT expiry limits live impersonation — does not protect recorded traffic',
      detail:
        'Recovering the PKINIT AS reply key exposes that client’s TGT session key and all recorded ticket replies and sessions keyed from it at any later date, even long after the 10-hour default ticket expiry.',
    },
    {
      id: 'krb-krbtgt-boundary',
      from: 'kdc',
      to: 'kdc',
      label: 'KRBTGT long-term key remains unexposed by PKINIT',
      sublabel:
        'KRBTGT key is never transmitted in PKINIT; a Golden Ticket requires classical theft (e.g. DC credential dumping)',
      badge: 'Separate threat',
      tone: 'ok',
      detail:
        'Breaking a PKINIT exchange does not reveal the KRBTGT long-term key. Separately, recovering the private key of a CA trusted for smart card logon would allow issuing a certificate for any user, so CA and KDC certificates also need post-quantum signatures.',
    },
  ]
}

export const ZeroTrustIdentityBoundaryMap: FC = () => {
  const zones = useMemo(() => buildZeroTrustZones(), [])
  return (
    <TrustBoundaryMap
      title="PQC-Aware Zero Trust Identity Architecture Boundaries"
      description="Maps all five Zero Trust identity pillars across endpoint attestation, hybrid TLS transport, IdP token signing & policy enforcement, and tamper-evident audit anchoring."
      zones={zones}
      crossings={[
        {
          id: 'zt-ep-to-tls',
          from: 'zt-endpoint',
          to: 'zt-transport',
          label: 'Device attestation cert + client identity claim',
          tone: 'warn',
        },
        {
          id: 'zt-tls-to-idp',
          from: 'zt-transport',
          to: 'zt-idp-pep',
          label: 'Hybrid TLS 1.3 (X25519MLKEM768) carrying ML-DSA JWT / SAML',
          tone: 'info',
        },
        {
          id: 'zt-pep-to-audit',
          from: 'zt-idp-pep',
          to: 'zt-audit',
          label: 'Authorized events anchored with SLH-DSA / ML-DSA or 256-bit HMAC',
          tone: 'ok',
        },
      ]}
      note="Click any pillar node to inspect its current classical cryptography, PQC target, and migration constraints."
      source="IAMPQC module data (ZERO_TRUST_LAYERS), FIPS 203/204/205, RFC 9846, RFC 10024"
    />
  )
}

export const KerberosPkinitScopeSequence: FC = () => {
  const messages = useMemo(() => buildKerberosPkinitMessages(), [])
  return (
    <ProtocolSequenceDiagram
      title="Kerberos PKINIT Key Scope: AS Reply Key vs TGT Session Key vs KRBTGT Key"
      description="Separates what a quantum break of PKINIT Diffie-Hellman or RSA key delivery exposes (one client’s AS reply key, TGT session key, and recorded traffic) from the unexposed KRBTGT long-term key."
      actors={KERBEROS_ACTORS}
      messages={messages}
      note="Active Directory default Maximum lifetime for user ticket is 10 hours: expiry limits live impersonation but does not protect recorded traffic keyed from a recovered session key."
      source="RFC 4120, RFC 4556 (PKINIT), Active Directory Kerberos documentation"
    />
  )
}
