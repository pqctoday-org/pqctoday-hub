// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  DecisionGateTree,
  ProtocolSequenceDiagram,
  type DecisionGate,
  type DecisionScenario,
  type ProtocolSequenceVariant,
} from '@/components/grammar/infographics'
import { getAlgorithm } from '@/data/algorithmProperties'
import { ALGORITHM_OIDS, RECIPIENT_INFO_COMPARISON } from '../data/emailSigningConstants'

const mlKem768CtBytes = getAlgorithm('ML-KEM-768').signatureOrCiphertextBytes

const rsaOaepOid = ALGORITHM_OIDS.find((a) => a.name === 'RSA-OAEP')?.oid ?? '1.2.840.113549.1.1.7'
const mlKem768Oid =
  ALGORITHM_OIDS.find((a) => a.name === 'ML-KEM-768')?.oid ?? '2.16.840.1.101.3.4.4.2'
const aesGcmOid =
  ALGORITHM_OIDS.find((a) => a.name === 'AES-256-GCM')?.oid ?? '2.16.840.1.101.3.4.1.46'

const kemMechanismRow = RECIPIENT_INFO_COMPARISON.find((r) => r.field === 'Key Mechanism')
const kdfRow = RECIPIENT_INFO_COMPARISON.find((r) => r.field === 'Key Derivation')
const keyWrapRow = RECIPIENT_INFO_COMPARISON.find((r) => r.field === 'Key Wrap')
const ciphertextRow = RECIPIENT_INFO_COMPARISON.find((r) => r.field === 'Ciphertext Field')

const CMS_ACTORS = [
  {
    id: 'sender',
    label: 'S/MIME Sender',
    sublabel: 'Builds AuthEnvelopedData',
    tone: 'info' as const,
  },
  {
    id: 'recipient',
    label: 'S/MIME Recipient',
    sublabel: 'Unwraps CEK & decrypts',
    tone: 'neutral' as const,
  },
]

const CMS_VARIANTS: ProtocolSequenceVariant[] = [
  {
    id: 'rsa-oaep',
    label: 'Classical KeyTransRecipientInfo (RSA-OAEP)',
    badge: 'Quantum-vulnerable',
    badgeTone: 'critical',
    summary:
      'Sender generates a random Content Encryption Key (CEK) and encrypts it directly with the recipient RSA public key.',
    messages: [
      {
        id: 'kt-cek',
        from: 'sender',
        to: 'sender',
        label: 'Generate random CEK & encrypt directly with RSA-OAEP',
        sublabel: `${kemMechanismRow?.classicalValue ?? 'RSA-OAEP encrypts CEK directly'} (OID ${rsaOaepOid})`,
        warning: 'Direct RSA encryption of the CEK falls to Shor on a CRQC',
        detail:
          'KeyTransRecipientInfo carries the directly RSA-encrypted CEK in encryptedKey with no KDF or key-wrap step.',
      },
      {
        id: 'kt-send',
        from: 'sender',
        to: 'recipient',
        label: 'CMS AuthEnvelopedData (KeyTransRecipientInfo)',
        sublabel: `encryptedKey (RSA ciphertext) + AES-256-GCM ciphertext & MAC (OID ${aesGcmOid})`,
        encrypted: true,
        rfcRef: 'RFC 5652 / RFC 5083',
        detail:
          'The recipient decrypts encryptedKey with its RSA private key to recover the CEK and then authenticates and decrypts the email body.',
      },
    ],
  },
  {
    id: 'kem-rfc9629',
    label: 'PQC KEMRecipientInfo (RFC 9629 + ML-KEM-768)',
    badge: 'RFC 9629',
    badgeTone: 'ok',
    summary:
      'RFC 9629 adds KEMRecipientInfo as an OtherRecipientInfo (id-ori-kem): ML-KEM encapsulates a shared secret, HKDF derives a key-encryption key, and AES-256-WRAP wraps the CEK.',
    messages: [
      {
        id: 'kem-encaps',
        from: 'sender',
        to: 'sender',
        label: 'ML-KEM-768 Encapsulate → (kemct, shared_secret)',
        sublabel: `${kemMechanismRow?.pqcValue ?? 'KEM encapsulation produces shared secret'} (OID ${mlKem768Oid})`,
        bytes: `${mlKem768CtBytes.toLocaleString('en-US')} B kemct`,
        rfcRef: 'FIPS 203',
        detail: `ML-KEM is a key encapsulation mechanism rather than public-key encryption: it outputs a shared secret and a ${mlKem768CtBytes.toLocaleString('en-US')} B ciphertext (kemct).`,
      },
      {
        id: 'kem-kdf-wrap',
        from: 'sender',
        to: 'sender',
        label: 'HKDF-SHA256 → KEK → AES-256-WRAP(CEK)',
        sublabel: `${kdfRow?.pqcValue ?? 'KDF derives key-wrap key'}; ${keyWrapRow?.pqcValue ?? 'AES-256-WRAP wraps CEK'}`,
        bytes: '40 B wrapped CEK',
        rfcRef: 'RFC 9629 §4',
        detail:
          'HKDF-SHA256 derives a key-encryption key from the ML-KEM shared secret, and AES-256-WRAP wraps the random 32 B CEK into encryptedKey.',
      },
      {
        id: 'kem-send',
        from: 'sender',
        to: 'recipient',
        label: 'CMS AuthEnvelopedData (OtherRecipientInfo: KEMRecipientInfo)',
        sublabel: `${ciphertextRow?.pqcValue ?? 'kemct and encryptedKey'} + AES-256-GCM body & MAC`,
        encrypted: true,
        rfcRef: 'RFC 9629 / RFC 5083',
        detail:
          'kemct (used to decapsulate the shared secret) and encryptedKey (the wrapped CEK) are two distinct ciphertexts carried inside KEMRecipientInfo.',
      },
      {
        id: 'kem-open',
        from: 'recipient',
        to: 'recipient',
        label: 'Decaps(kemct) → HKDF → Unwrap(encryptedKey) → CEK',
        sublabel: 'Recipient recovers CEK and decrypts AES-256-GCM AuthEnvelopedData',
        encrypted: true,
        detail:
          'Decapsulation recovers the shared secret, HKDF recomputes the key-encryption key, and AES-256-UNWRAP recovers the CEK.',
      },
    ],
  },
  {
    id: 'dual-fallback-warning',
    label: 'Dual RecipientInfo Fallback Warning',
    badge: 'Fallback ≠ Hybrid',
    badgeTone: 'warn',
    summary:
      'Including both a classical KeyTransRecipientInfo and a PQC KEMRecipientInfo for the same CEK is interoperability fallback, not hybrid security.',
    messages: [
      {
        id: 'dual-wrap',
        from: 'sender',
        to: 'recipient',
        label: 'AuthEnvelopedData with TWO RecipientInfo entries for one CEK',
        sublabel:
          'Entry 1: KeyTransRecipientInfo (RSA-OAEP) · Entry 2: KEMRecipientInfo (ML-KEM-768)',
        encrypted: true,
        warning: 'Confidentiality collapses to the weakest decryption path (RSA-OAEP)',
        rfcRef: 'RFC 9629',
        detail:
          'Because either RecipientInfo entry independently unlocks the same CEK, a harvest-now-decrypt-later attacker only needs to break the RSA-OAEP entry. A true combined hybrid KEM merges both shared secrets before deriving the KEK.',
      },
    ],
  },
]

export const CmsKemSequenceVisual: FC = () => (
  <ProtocolSequenceDiagram
    title="CMS Email Encryption: Key Transport vs RFC 9629 KEMRecipientInfo"
    description="Compare classical RSA-OAEP key transport, PQC ML-KEM-768 KEMRecipientInfo, and why dual RecipientInfo entries provide fallback rather than hybrid confidentiality."
    actors={CMS_ACTORS}
    variants={CMS_VARIANTS}
    defaultVariantId="kem-rfc9629"
    variantLabel="CMS recipient transport mode"
    source="RFC 5652, RFC 5083, RFC 9629, FIPS 203"
  />
)

const OPENPGP_CMS_GATES: DecisionGate[] = [
  { id: 'envelope', number: 1, question: 'Envelope & trust format' },
  { id: 'pairing', number: 2, question: 'Hybrid vs standalone rule' },
  { id: 'key-version', number: 3, question: 'Key version / migration path' },
]

const OPENPGP_CMS_SCENARIOS: DecisionScenario[] = [
  {
    id: 'openpgp-lattice',
    label: 'OpenPGP RFC 9980 (ML-KEM / ML-DSA)',
    answers: [
      { gateId: 'envelope', answer: 'OpenPGP packets (no X.509)', tone: 'info' },
      { gateId: 'pairing', answer: 'PQ/T composite mandatory', tone: 'warn' },
      {
        gateId: 'key-version',
        answer: 'v6 keys (v4 subkey allowed for ID 35)',
        tone: 'info',
      },
    ],
    verdict: 'MUST implement ML-KEM-768+X25519 (ID 35) & ML-DSA-65+Ed25519 (ID 30)',
    verdictTone: 'ok',
    explanation:
      'RFC 9980 binds ML-KEM and ML-DSA to elliptic-curve partners so security holds if either component survives. Existing v4 keys may add an ID 35 encryption subkey without a full primary-key rollover, while PQ signing requires a v6 primary key.',
  },
  {
    id: 'openpgp-slh',
    label: 'OpenPGP RFC 9980 (SLH-DSA)',
    answers: [
      { gateId: 'envelope', answer: 'OpenPGP packets (no X.509)', tone: 'info' },
      { gateId: 'pairing', answer: 'Standalone permitted (hash-based)', tone: 'ok' },
      { gateId: 'key-version', answer: 'v6 keys only (IDs 32–34)', tone: 'info' },
    ],
    verdict: 'MAY implement standalone SLH-DSA-SHAKE-128s / 128f / 256s',
    verdictTone: 'info',
    explanation:
      'SLH-DSA is the sole standalone PQC algorithm in RFC 9980, intended for long-lived signatures where avoiding a lattice assumption is preferred; it requires RFC 9580 v6 keys.',
  },
  {
    id: 'lamps-cms',
    label: 'S/MIME / LAMPS CMS (RFC 9629 & RFC 9882)',
    answers: [
      { gateId: 'envelope', answer: 'CMS + X.509 certificates', tone: 'info' },
      { gateId: 'pairing', answer: 'Standalone PQC; hybrid is policy', tone: 'ok' },
      {
        gateId: 'key-version',
        answer: 'Separate signing & encryption X.509 certs',
        tone: 'info',
      },
    ],
    verdict: 'RFC 9629 (ML-KEM) + RFC 9882 (ML-DSA) define standalone CMS formats',
    verdictTone: 'ok',
    explanation:
      'Unlike RFC 9980, the LAMPS CMS RFCs standardize standalone ML-KEM and ML-DSA formats and leave hybrid composition to deployment policy, using separate X.509 certificates for signing and encryption.',
  },
]

export const OpenPgpVsCmsGateVisual: FC = () => (
  <DecisionGateTree
    title="Email PQC Standards Decision Path: OpenPGP (RFC 9980) vs LAMPS CMS"
    description="Trace how trust format, hybrid mandates, and key-version rules diverge between OpenPGP and S/MIME CMS."
    gates={OPENPGP_CMS_GATES}
    scenarios={OPENPGP_CMS_SCENARIOS}
    scenarioLabel="Email PQC standard profile"
    source="RFC 9580, RFC 9980, RFC 9629, RFC 9882"
  />
)
