// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { CSC_API_ENDPOINTS, OPENID4VCI_METADATA, OPENID4VP_PRESENTATION_DEF } from '../constants'

function buildEudiTrustZones(): TrustBoundaryZone[] {
  const pidFormat = OPENID4VCI_METADATA.credential_configurations_supported[0]?.format ?? 'mso_mdoc'
  const descriptorCount = OPENID4VP_PRESENTATION_DEF.input_descriptors.length

  return [
    {
      id: 'eudi-trust-anchors',
      label: 'EU Public Trust Anchors',
      sublabel: 'Separate registries for QTSPs vs PID and Wallet Providers',
      badge: '2 trust lists',
      kind: 'protected',
      nodes: [
        {
          id: 'eudi-ntl',
          label: 'National Trusted Lists',
          sublabel: 'Machine-readable registries of Qualified Trust Service Providers (QTSPs)',
          badge: 'QTSPs & QEAA',
          tone: 'ok',
          detail:
            'Each Member State maintains a National Trusted List anchoring qualified certificates, qualified electronic attestations of attributes (QEAA), and QES providers.',
          risk: 'Verifiers must validate chains against current trusted lists rather than assuming issuer validity.',
        },
        {
          id: 'eudi-lote',
          label: 'Lists of Trusted Entities (LoTE)',
          sublabel: 'Trust anchors for PID Providers and EUDI Wallet Providers',
          badge: 'PID & Wallets',
          tone: 'info',
          detail:
            'PID Providers and Wallet Providers are not trust service providers, so their public trust anchors are published in LoTE registries rather than National Trusted Lists.',
          risk: 'Confusing National Trusted Lists with LoTE leads to broken PID or Wallet Unit Attestation verification.',
        },
      ],
    },
    {
      id: 'eudi-issuers',
      label: 'Credential Issuers (OpenID4VCI)',
      sublabel: 'Two mandatory ARF selective-disclosure formats',
      badge: '2 issuer formats',
      kind: 'boundary',
      nodes: [
        {
          id: 'eudi-pid-issuer',
          label: `PID Issuer (${pidFormat})`,
          sublabel: 'ISO 18013-5 CBOR binary format for proximity (NFC/BLE) and remote flows',
          badge: 'CBOR / COSE',
          tone: 'info',
          detail: `Sample issuer ${OPENID4VCI_METADATA.credential_issuer} exposes ${OPENID4VCI_METADATA.credential_endpoint} using COSE key binding.`,
          risk: 'Current OpenID4VCI examples use classical ES256/ES384 signatures vulnerable to future quantum forgery.',
        },
        {
          id: 'eudi-eaa-issuer',
          label: 'EAA / QEAA Issuer (dc+sd-jwt)',
          sublabel: 'JSON text format built on SD-JWT (RFC 9901) for remote online APIs',
          badge: 'JSON / JOSE',
          tone: 'ok',
          detail:
            'Uses salted hash digests so the holder discloses only selected claims while concealing undisclosed attributes.',
          risk: 'Issuer signatures and holder key-binding signatures require PQC algorithm migration alongside JOSE/COSE profiles.',
        },
      ],
    },
    {
      id: 'eudi-wallet-qtsp',
      label: 'Holder EUDI Wallet & Remote QTSP',
      sublabel: 'Device key binding (WSCD) and remote qualified signing (CSC API v2)',
      badge: '2 holder services',
      kind: 'protected',
      nodes: [
        {
          id: 'eudi-wscd',
          label: 'Wallet Secure Cryptographic Device (WSCD)',
          sublabel: 'Holds holder key-binding keys and produces device proofs',
          badge: 'Holder custody',
          tone: 'ok',
          detail:
            'Binds issued PID and attestations to hardware-protected keys so presentations prove holder possession over a verifier nonce.',
          risk: 'Phone secure elements must gain PQC or hybrid signature support as ETSI TS 119 312 V2.2.1 profiles are adopted.',
        },
        {
          id: 'eudi-csc-qtsp',
          label: 'Remote QTSP (CSC API v2)',
          sublabel: `Signs document hashes via ${CSC_API_ENDPOINTS.signatures_signHash}`,
          badge: 'Remote QES',
          tone: 'info',
          detail: `Remote signing authorizes credentials at ${CSC_API_ENDPOINTS.credentials_authorize} and requests hash signing at ${CSC_API_ENDPOINTS.signatures_signHash}.`,
          risk: 'Qualified status depends on audited QTSP infrastructure and qualified certificates, not merely calling a signing endpoint.',
        },
      ],
    },
    {
      id: 'eudi-rp',
      label: 'Relying Party Verifier (OpenID4VP)',
      sublabel: `Registered claim requests (${descriptorCount} sample descriptors) & privacy boundaries`,
      badge: '2 verifier checks',
      kind: 'external',
      nodes: [
        {
          id: 'eudi-vp-request',
          label: 'Registered Presentation Request',
          sublabel: `Presentation definition: ${OPENID4VP_PRESENTATION_DEF.id} (mso_mdoc + dc+sd-jwt)`,
          badge: 'Article 5b',
          tone: 'info',
          detail:
            'Relying Parties register the attributes they intend to request and verify issuer signatures, key-binding proofs, and revocation status.',
          risk: 'Selective disclosure formats do not decide whether a verifier’s attribute request is lawful or proportionate.',
        },
        {
          id: 'eudi-linkability',
          label: 'RFC 9901 §10.1 Linkability & Collusion Limits',
          sublabel: 'Salted-hash formats cannot prevent issuer/verifier collusion',
          badge: 'Privacy limit',
          tone: 'warn',
          detail:
            'Re-presenting one credential across verifiers allows verifier collusion; batch issuance mitigates verifier-to-verifier correlation, but RFC 9901 §10.1 notes issuer/verifier collusion remains possible in salted-hash formats.',
          risk: 'Treat unlinkability as a bounded property requiring operational controls beyond credential encoding.',
        },
      ],
    },
  ]
}

function buildEudiPqcRungs(): ClaimLadderRung[] {
  return [
    {
      id: 'eudi-rung-reg',
      rungNumber: 1,
      label: 'Operative Regulation EU 2024/1183 & EUDI ARF',
      badge: 'No PQC mention',
      tone: 'mute',
      proves:
        'Establishes legal mandates for Member State EUDI Wallets (24 Dec 2026), trust lists, and mandatory mdoc / SD-JWT credential formats.',
      doesNotProve:
        'Does not mention quantum computing or mandate post-quantum signature algorithms in the regulation and ARF texts checked.',
      checkHow:
        'Check the implementing regulations and current ARF release notes separately from national PQC guidance.',
    },
    {
      id: 'eudi-rung-sdjwt',
      rungNumber: 2,
      label: 'Algorithm-Agile SD-JWT (RFC 9901)',
      badge: 'Format agility',
      tone: 'info',
      proves:
        'Leaves signature algorithm selection to the application profile, explicitly permitting post-quantum algorithms when ready.',
      doesNotProve:
        'Does not ship ML-DSA support in wallets, secure elements, or OpenID4VCI/VP deployments by itself.',
      checkHow:
        'Confirm whether your wallet SDK, issuer, and verifier profiles support RFC 9964 ML-DSA identifiers end to end.',
    },
    {
      id: 'eudi-rung-etsi',
      rungNumber: 3,
      label: 'ETSI TS 119 312 V2.2.1 (December 2026)',
      badge: 'Hybrid / PQC suites',
      tone: 'ok',
      proves:
        'Specifies hybrid classical+ML-DSA suites (including ML-DSA-44 for mobile secure elements) and states ECDSA shall not be used alone where quantum protection is required.',
      doesNotProve:
        'Leaves migration schedules and deadlines outside its scope, and leaves specific ZKP/proof systems to wallet technical specifications.',
      checkHow:
        'Match your QTSP and wallet cryptographic suite against ETSI TS 119 312 V2.2.1 Table 3.3.',
    },
    {
      id: 'eudi-rung-nis',
      rungNumber: 4,
      label: 'Recommended NIS CG Part 1 v1.1 Roadmap',
      badge: 'Recommended timeline',
      tone: 'warn',
      proves:
        'Recommends Member State milestones (initial roadmaps & pilots by 31 Dec 2026; high-risk transition by 31 Dec 2030; medium-risk by 31 Dec 2035).',
      doesNotProve:
        'Does not name the EUDI Wallet explicitly and is a coordinated recommendation rather than a statutory eIDAS 2.0 amendment.',
      checkHow:
        'Map each wallet component to its national risk class and document residual risk if a recommended date cannot be met.',
    },
  ]
}

export const EudiTrustBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildEudiTrustZones(), [])
  return (
    <TrustBoundaryMap
      title="EUDI Wallet Trust Anchors, Issuance, Remote QES & Verification Boundaries"
      description="Maps how National Trusted Lists and LoTE anchor OpenID4VCI issuance, WSCD/CSC v2 signing, and OpenID4VP verification."
      zones={zones}
      crossings={[
        {
          id: 'eudi-cross-issue',
          from: 'eudi-issuers',
          to: 'eudi-wallet-qtsp',
          label: 'OpenID4VCI issuance (mso_mdoc CBOR & dc+sd-jwt JSON)',
          tone: 'info',
        },
        {
          id: 'eudi-cross-verify',
          from: 'eudi-wallet-qtsp',
          to: 'eudi-rp',
          label: 'OpenID4VP presentation + holder key-binding proof (verified via NTL / LoTE)',
          tone: 'ok',
        },
      ]}
      note="Relying Parties verify issuer authenticity offline against National Trusted Lists (QTSPs) and LoTE (PID & Wallet Providers). Repeated presentations of one credential remain linkable."
      source="DigitalID constants (OPENID4VCI_METADATA, OPENID4VP_PRESENTATION_DEF, CSC_API_ENDPOINTS)"
    />
  )
}

export const EudiPqcReadinessLadderVisual: FC = () => {
  const rungs = useMemo(() => buildEudiPqcRungs(), [])
  return (
    <ClaimScopeLadder
      title="EUDI Ecosystem Post-Quantum Specification & Roadmap Ladder"
      description="Separates operative eIDAS 2.0 texts from RFC 9901 agility, ETSI TS 119 312 V2.2.1 cryptographic suites, and the recommended NIS Cooperation Group roadmap."
      rungs={rungs}
      defaultSelectedId="eudi-rung-etsi"
      note="Placing specific EUDI Wallet components into NIS Cooperation Group risk tiers is a planning judgment, not a requirement stated inside EU 2024/1183."
      source="Regulation (EU) 2024/1183, RFC 9901, ETSI TS 119 312 V2.2.1, and NIS CG Roadmap Part 1 v1.1"
    />
  )
}
