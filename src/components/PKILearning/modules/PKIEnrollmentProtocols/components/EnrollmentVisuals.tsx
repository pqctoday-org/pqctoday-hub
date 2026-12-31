// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  ProtocolSequenceDiagram,
  type ProtocolSequenceVariant,
} from '@/components/grammar/infographics'
import { getAlgorithm } from '@/data/algorithmProperties'
import { ML_DSA_ALG, ML_KEM_ALG } from '../constants'

const mlDsaProps = getAlgorithm(ML_DSA_ALG)
const mlKemProps = getAlgorithm(ML_KEM_ALG)

const ENROLLMENT_ACTORS = [
  { id: 'ee', label: 'End Entity', sublabel: 'Holds new PQC private key', tone: 'info' as const },
  {
    id: 'ca',
    label: 'RA / CA Server',
    sublabel: 'Verifies POP & issues cert',
    tone: 'neutral' as const,
  },
]

const ENROLLMENT_VARIANTS: ProtocolSequenceVariant[] = [
  {
    id: 'cmpv3-kem-pop',
    label: 'CMPv3 ML-KEM POP (RFC 9810 encrCert)',
    badge: 'Indirect KEM POP',
    badgeTone: 'info',
    summary: `${ML_KEM_ALG} keys only encapsulate and decapsulate — they cannot sign a PKCS#10 CSR. CMPv3 (RFC 9810; RFC 4210 was obsoleted by RFC 9810) proves private-key possession by encrypting the newly issued certificate to the requester KEM public key.`,
    messages: [
      {
        id: 'cmp-ir',
        from: 'ee',
        to: 'ca',
        label: `CMP ir / kur (CRMF POPOPrivKey = encrCert)`,
        sublabel: `Carries ${ML_KEM_ALG} public key (RFC 9935 OID); no CSR signature is possible`,
        bytes: `${mlKemProps.publicKeyBytes.toLocaleString('en-US')} B pubkey`,
        rfcRef: 'RFC 9810 / RFC 4211',
        detail:
          'CRMF replaces PKCS#10 signature POP with POPOPrivKey subsequentMessage set to encrCert (or challengeResp). Neither EST (RFC 7030) nor SCEP (RFC 8894) supports native KEM private-key POP.',
      },
      {
        id: 'cmp-ip',
        from: 'ca',
        to: 'ee',
        label: 'CMP ip / kup (EncryptedCert via ML-KEM)',
        sublabel: `CA encapsulates to ${ML_KEM_ALG} pubkey and encrypts the new certificate`,
        bytes: `${mlKemProps.signatureOrCiphertextBytes.toLocaleString('en-US')} B kemct`,
        encrypted: true,
        rfcRef: 'RFC 9810 §5.2.8',
        detail: `The CA runs ${ML_KEM_ALG} encapsulation (${mlKemProps.signatureOrCiphertextBytes.toLocaleString('en-US')} B ciphertext) and wraps the issued certificate under the derived symmetric key so only the private-key holder can recover it.`,
      },
      {
        id: 'cmp-decaps',
        from: 'ee',
        to: 'ee',
        label: 'Decapsulate & Decrypt Issued Certificate',
        sublabel:
          'Only the holder of the matching ML-KEM private key recovers the plaintext certificate',
        encrypted: true,
        detail:
          'Decapsulation recovers the shared secret and decrypts the certificate, establishing technical proof of possession for the key-establishment key.',
      },
      {
        id: 'cmp-certconf',
        from: 'ee',
        to: 'ca',
        label: 'CMP certConf (SHA-256 certHash)',
        sublabel:
          'Returns the hash of the recovered plaintext certificate to prove decryption succeeded',
        bytes: '32 B hash',
        encrypted: true,
        rfcRef: 'RFC 9810 §5.3.18',
        detail:
          'If the requester cannot decrypt the certificate, it cannot compute certHash and the CA rejects or revokes the pending issuance.',
      },
      {
        id: 'cmp-pkiconf',
        from: 'ca',
        to: 'ee',
        label: 'CMP pkiconf',
        sublabel:
          'CA acknowledges certHash and completes enrollment (RFC 4210 obsoleted by RFC 9810)',
        encrypted: true,
        detail:
          'RFC 9810 (CMPv3; RFC 4210 obsoleted by RFC 9810) finalizes the transaction once the CA validates certConf. Separately, RFC 9883 allows signing a possession statement with an existing signature key when CA policy accepts it.',
      },
    ],
  },
  {
    id: 'signature-pop',
    label: 'Signature POP — EST / ACME / CMP (ML-DSA)',
    badge: 'Direct CSR POP',
    badgeTone: 'ok',
    summary: `Signing keys (${ML_DSA_ALG} under RFC 9881 or SLH-DSA under RFC 9909) prove possession directly by signing the PKCS#10 CSR or CRMF POPOSigningKey.`,
    messages: [
      {
        id: 'sig-csr',
        from: 'ee',
        to: 'ca',
        label: `PKCS#10 CSR or CRMF POPOSigningKey (${ML_DSA_ALG})`,
        sublabel: `Subject private key signs the request structure (EST simpleenroll, ACME finalize, or CMP ir)`,
        bytes: `${mlDsaProps.publicKeyBytes.toLocaleString('en-US')} B pk + ${mlDsaProps.signatureOrCiphertextBytes.toLocaleString('en-US')} B sig`,
        rfcRef: 'RFC 7030 / RFC 9881',
        detail: `${ML_DSA_ALG} carries a ${mlDsaProps.publicKeyBytes.toLocaleString('en-US')} B public key and ${mlDsaProps.signatureOrCiphertextBytes.toLocaleString('en-US')} B signature directly inside the enrollment request.`,
      },
      {
        id: 'sig-verify',
        from: 'ca',
        to: 'ca',
        label: 'Verify Signature POP & Apply CA Policy',
        sublabel: 'CA validates self-signature over the CSR/CRMF and checks authorization',
        detail:
          'Verification confirms the requester holds the private key matching the requested subject public key before signing the X.509 certificate.',
      },
      {
        id: 'sig-cert',
        from: 'ca',
        to: 'ee',
        label: 'Issued X.509 Certificate (PKCS#7 / CMP ip / ACME cert)',
        sublabel: 'Returned directly over HTTPS (EST/ACME) or CMP PKIMessage (RFC 9810)',
        rfcRef: 'RFC 7030 / RFC 9810',
        detail:
          'Because signature POP succeeded on the request itself, no encrypted-certificate challenge round trip is required to prove key possession.',
      },
    ],
  },
]

export const PqcEnrollmentSequenceVisual: FC = () => (
  <ProtocolSequenceDiagram
    title="PQC Certificate Enrollment: Indirect KEM POP vs Direct Signature POP"
    description="Switch protocol modes to see why ML-KEM keys require CMPv3 encrypted-certificate POP (RFC 9810) while ML-DSA keys use direct CSR or CRMF signature POP."
    actors={ENROLLMENT_ACTORS}
    variants={ENROLLMENT_VARIANTS}
    defaultVariantId="cmpv3-kem-pop"
    variantLabel="Enrollment proof-of-possession mode"
    source="RFC 7030 (EST), RFC 9810 (CMPv3; RFC 4210 obsoleted by RFC 9810), RFC 9881, RFC 9883, RFC 9935"
  />
)
