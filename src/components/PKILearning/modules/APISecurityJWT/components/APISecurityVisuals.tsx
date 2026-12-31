// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProportionalByteBar,
  ProtocolSequenceDiagram,
  type ByteBarRow,
  type ProtocolSequenceVariant,
} from '@/components/grammar/infographics'
import {
  JOSE_KEY_AGREEMENT_ALGORITHMS,
  JOSE_SIGNING_ALGORITHMS,
  SAMPLE_JWT_PAYLOAD,
} from '../constants'
import { calculateJWTSize, createJWTHeader, createJWTPayload } from '../jwtUtils'

const SAMPLE_SIGNING_ALGS = [
  'ES256',
  'ML-DSA-44',
  'ML-DSA-65',
  'ML-DSA-87',
  'SLH-DSA-SHA2-128s',
] as const

const EXAMPLE_HEADER_BUDGET_BYTES = 8192

function buildTokenSizeRows(): ByteBarRow[] {
  const payloadB64Len = createJWTPayload(SAMPLE_JWT_PAYLOAD).length
  return SAMPLE_SIGNING_ALGS.map((joseAlg) => {
    const algo = JOSE_SIGNING_ALGORITHMS.find((a) => a.jose === joseAlg)
    if (!algo) {
      throw new Error(`Missing JOSE signing algorithm entry for ${joseAlg}`)
    }
    const headerB64Len = createJWTHeader(algo.jose).length
    const { signatureB64, dots } = calculateJWTSize(0, 0, algo.sigBytes ?? 0)
    const total = headerB64Len + payloadB64Len + dots + signatureB64

    return {
      id: algo.jose,
      label: algo.name,
      sublabel: algo.spec
        ? `${algo.spec} · raw signature ${(algo.sigBytes ?? 0).toLocaleString('en-US')} B`
        : `Classical baseline · raw signature ${(algo.sigBytes ?? 0).toLocaleString('en-US')} B`,
      badge: algo.broken
        ? 'Quantum-vulnerable'
        : total > EXAMPLE_HEADER_BUDGET_BYTES
          ? 'Above 8 KiB example'
          : `NIST L${algo.nistLevel}`,
      badgeTone: algo.broken ? 'warn' : total > EXAMPLE_HEADER_BUDGET_BYTES ? 'critical' : 'ok',
      segments: [
        {
          id: 'header',
          label: 'Header (b64url)',
          bytes: headerB64Len,
          tone: 'info',
          detail: `Base64url-encoded JOSE header {"alg":"${algo.jose}","typ":"JWT"}.`,
        },
        {
          id: 'payload',
          label: 'Payload (b64url)',
          bytes: payloadB64Len,
          tone: 'neutral',
          detail:
            'Base64url-encoded sample claims object (sub, name, iat, exp, iss, aud, roles). Identical across every algorithm.',
        },
        {
          id: 'dots',
          label: 'Dots (2 B)',
          bytes: dots,
          tone: 'mute',
          detail:
            'Two ASCII "." separators joining header, payload, and signature in JWS Compact Serialization.',
        },
        {
          id: 'signature',
          label: 'Signature (b64url)',
          bytes: signatureB64,
          tone: algo.broken ? 'warn' : total > EXAMPLE_HEADER_BUDGET_BYTES ? 'critical' : 'ok',
          detail: `Raw ${(algo.sigBytes ?? 0).toLocaleString('en-US')} B signature expands by ~33% in base64url (${signatureB64.toLocaleString('en-US')} B), dominating the serialized JWT.`,
        },
      ],
    }
  })
}

export const JwtTokenSizeVisual: FC = () => {
  const rows = useMemo(() => buildTokenSizeRows(), [])
  return (
    <ProportionalByteBar
      title="Compact JWT Size Breakdown Across Classical and PQC Signing Algorithms"
      description="Click any segment to inspect how base64url signature growth drives total Authorization header size relative to an 8 KiB example budget."
      rows={rows}
      unit="B"
      referenceLine={{
        value: EXAMPLE_HEADER_BUDGET_BYTES,
        label: 'Example 8 KiB header budget',
      }}
      note="Example header budget (varies by server): 8 KiB. Computed from the module sample claims payload; actual request budgets must also include cookies, DPoP proofs (when used), and other HTTP headers. Configured server limits vary by deployment."
      source="RFC 7515, RFC 9964 (ML-DSA for JOSE), draft-ietf-cose-sphincs-plus-10, FIPS 204/205"
    />
  )
}

const JWE_ACTORS = [
  { id: 'sender', label: 'JWE Sender', sublabel: 'Encrypting party', tone: 'info' as const },
  {
    id: 'recipient',
    label: 'JWE Recipient',
    sublabel: 'Holds private key',
    tone: 'neutral' as const,
  },
]

function buildJweVariants(): ProtocolSequenceVariant[] {
  const ecdhAlgo = JOSE_KEY_AGREEMENT_ALGORITHMS.find((a) => a.jose === 'ECDH-ES')
  const hpke12Algo = JOSE_KEY_AGREEMENT_ALGORITHMS.find((a) => a.jose === 'HPKE-12')
  const hpke9Algo = JOSE_KEY_AGREEMENT_ALGORITHMS.find((a) => a.jose === 'HPKE-9')

  return [
    {
      id: 'classical-ecdh-es',
      label: 'Classical JWE (ECDH-ES + Concat KDF → CEK)',
      badge: 'Quantum-vulnerable',
      badgeTone: 'critical',
      summary:
        'Sender generates an ephemeral P-256 keypair, runs ECDH with the recipient public key, and derives the Content Encryption Key via Concat KDF.',
      messages: [
        {
          id: 'ecdh-epk',
          from: 'sender',
          to: 'sender',
          label: 'Generate ephemeral EC keypair & run ECDH',
          sublabel: 'ECDH(ephemeral_sk, recipient_pk) → Z → Concat KDF → CEK',
          bytes: `${ecdhAlgo?.keyBytes ?? 65} B epk`,
          warning: 'Vulnerable to harvest-now-decrypt-later via Shor on ECDLP',
          detail:
            'Recording the ephemeral public key (epk) in the JOSE header lets a future CRQC recover the ephemeral private scalar and recompute the CEK.',
        },
        {
          id: 'ecdh-send',
          from: 'sender',
          to: 'recipient',
          label: 'JWE Compact Serialization (alg: ECDH-ES)',
          sublabel: 'Header (with epk) · Empty Encrypted Key · IV · Ciphertext · Tag',
          bytes: `${ecdhAlgo?.ctBytes ?? 0} B encrypted key`,
          encrypted: true,
          rfcRef: 'RFC 7518 §4.6',
          detail:
            'In Direct Key Agreement (ECDH-ES), the JWE Encrypted Key segment is empty because the CEK is derived directly from the ephemeral-static Diffie-Hellman secret.',
        },
        {
          id: 'ecdh-open',
          from: 'recipient',
          to: 'recipient',
          label: 'Allowlist alg check → ECDH → AEAD Decrypt',
          sublabel: 'Recipient verifies alg allowlist for this key before deriving CEK',
          encrypted: true,
          detail:
            'Even after migrating algorithms, the recipient must enforce an explicit per-key algorithm allowlist before attempting decryption.',
        },
      ],
    },
    {
      id: 'hpke-pqc',
      label: 'HPKE Integrated Encryption (HPKE-12 ML-KEM-768 / HPKE-9 X-Wing)',
      badge: 'PQC / Hybrid',
      badgeTone: 'ok',
      summary:
        'HPKE encapsulates a fresh shared secret to the recipient KEM key, derives the AEAD key and nonce via the HPKE key schedule, and seals the payload directly.',
      messages: [
        {
          id: 'hpke-encaps',
          from: 'sender',
          to: 'sender',
          label: 'HPKE SetupBaseS (ML-KEM-768 or X-Wing)',
          sublabel:
            'Encaps(recipient_pk) → (enc ciphertext, shared_secret) → HPKE key schedule (SHAKE256) → AEAD key + nonce',
          bytes: `${(hpke12Algo?.ctBytes ?? 1088).toLocaleString('en-US')} B / ${(hpke9Algo?.ctBytes ?? 1120).toLocaleString('en-US')} B enc`,
          rfcRef: 'draft-ietf-jose-hpke-pq-pqt-02',
          detail: `HPKE-12 (ML-KEM-768) produces a ${(hpke12Algo?.ctBytes ?? 1088).toLocaleString('en-US')} B encapsulated key; HPKE-9 (X-Wing: ML-KEM-768 + X25519) produces a ${(hpke9Algo?.ctBytes ?? 1120).toLocaleString('en-US')} B encapsulated key.`,
        },
        {
          id: 'hpke-send',
          from: 'sender',
          to: 'recipient',
          label: 'JWE Integrated Encryption (alg: HPKE-12 / HPKE-9)',
          sublabel:
            'JWE Encrypted Key carries enc · AES-256-GCM(key, nonce, payload, AAD = protected header)',
          bytes: `${(hpke12Algo?.ctBytes ?? 1088).toLocaleString('en-US')}–${(hpke9Algo?.ctBytes ?? 1120).toLocaleString('en-US')} B enc`,
          encrypted: true,
          rfcRef: 'draft-ietf-jose-hpke-encrypt-22',
          detail:
            'Unlike classical JWE key wrapping, HPKE Integrated Encryption omits a separate JWE IV and derives both key and nonce inside the HPKE context.',
        },
        {
          id: 'hpke-open',
          from: 'recipient',
          to: 'recipient',
          label: 'Allowlist alg check → HPKE Decaps → AEAD Open',
          sublabel:
            'Recipient checks expected alg for key, decapsulates enc, and authenticates header AAD + payload',
          encrypted: true,
          detail:
            'Decapsulation recovers the shared secret with no known quantum attack on ML-KEM-768; X-Wing (HPKE-9) combines ML-KEM-768 with X25519.',
        },
      ],
    },
  ]
}

export const JweKeyAgreementVisual: FC = () => {
  const variants = useMemo(() => buildJweVariants(), [])
  return (
    <ProtocolSequenceDiagram
      title="JWE Key Establishment: Classical ECDH-ES vs Post-Quantum HPKE"
      description="Switch protocol modes to compare how classical ECDH-ES derives a CEK against how HPKE Integrated Encryption carries an ML-KEM or X-Wing encapsulated secret."
      actors={JWE_ACTORS}
      variants={variants}
      defaultVariantId="hpke-pqc"
      variantLabel="JWE key-agreement mode"
      source="RFC 7518, RFC 9180 (HPKE), draft-ietf-jose-hpke-encrypt-22, draft-ietf-jose-hpke-pq-pqt-02"
    />
  )
}
