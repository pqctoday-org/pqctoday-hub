// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ProtocolSequenceDiagram } from '@/components/grammar'

export const Ikev2PqcSequenceVisual: FC = () => (
  <ProtocolSequenceDiagram
    title="IKEv2 Handshake: Classical vs Pure ML-KEM vs RFC 9370 Hybrid"
    description="Toggle modes to compare why pure ML-KEM-1024 in unencrypted IKE_SA_INIT triggers IP fragmentation, whereas RFC 9370 Hybrid moves ML-KEM into encrypted, IKEv2-fragmentable IKE_INTERMEDIATE."
    variantLabel="IKEv2 key-exchange mode"
    defaultVariantId="hybrid"
    actors={[
      { id: 'init', label: 'Initiator', sublabel: 'VPN client / gateway', tone: 'info' },
      { id: 'resp', label: 'Responder', sublabel: 'VPN gateway', tone: 'neutral' },
    ]}
    variants={[
      {
        id: 'hybrid',
        label: 'RFC 9370 Hybrid (Recommended)',
        summary:
          'Classical ECDH fits inside 1-MTU unencrypted IKE_SA_INIT; ML-KEM runs next inside encrypted IKE_INTERMEDIATE where RFC 7383 IKEv2 fragmentation works.',
        messages: [
          {
            id: 'h-init-req',
            from: 'init',
            to: 'resp',
            label: 'IKE_SA_INIT (SA, KE=ECDH, Ni)',
            bytes: '~450 B',
            rfcRef: 'RFC 7296 / RFC 9370',
            sublabel: 'Fits comfortably under 1,500 B Ethernet MTU; announces ADDKE1 (ML-KEM).',
            detail:
              'Keeping classical ECDH in IKE_SA_INIT avoids unencrypted IP fragmentation and preserves compatibility with existing NATs and firewalls.',
          },
          {
            id: 'h-init-res',
            from: 'resp',
            to: 'init',
            label: 'IKE_SA_INIT (SA, KE=ECDH, Nr)',
            bytes: '~450 B',
            rfcRef: 'RFC 7296',
            sublabel: 'Both peers derive initial SKEYSEED and SK_* keys.',
          },
          {
            id: 'h-int-req',
            from: 'init',
            to: 'resp',
            label: 'IKE_INTERMEDIATE (SK{KE=ML-KEM-768 ek})',
            bytes: '~1,280 B',
            encrypted: true,
            rfcRef: 'RFC 9242 / RFC 9370',
            phaseDivider: 'Initial IKE keys derived — RFC 7383 IKEv2 fragmentation now available',
            sublabel:
              'ML-KEM encapsulation key travels encrypted and can be cleanly IKEv2-fragmented.',
            detail:
              'Even with ML-KEM-1024 (1,568 B public key), IKE_INTERMEDIATE splits cleanly at the IKEv2 layer (RFC 7383) instead of relying on fragile IP fragmentation.',
          },
          {
            id: 'h-int-res',
            from: 'resp',
            to: 'init',
            label: 'IKE_INTERMEDIATE (SK{KE=ML-KEM-768 ct})',
            bytes: '~1,180 B',
            encrypted: true,
            rfcRef: 'RFC 9370',
            sublabel: 'Responder returns ML-KEM ciphertext; both mix shared secret into SKEYSEED.',
          },
          {
            id: 'h-auth',
            from: 'init',
            to: 'resp',
            label: 'IKE_AUTH (SK{IDi, CERT, AUTH, SAi2})',
            encrypted: true,
            rfcRef: 'RFC 7296 / draft-ikev2-pqc-auth',
            sublabel: 'Peer authentication and Child SA (ESP) establishment.',
          },
        ],
      },
      {
        id: 'pure',
        label: 'Pure ML-KEM-1024 (MTU Risk)',
        summary:
          'No classical exchange precedes ML-KEM, so the 1,568 B encapsulation key must ride inside unencrypted IKE_SA_INIT before RFC 7383 fragmentation is possible.',
        messages: [
          {
            id: 'p-init-req',
            from: 'init',
            to: 'resp',
            label: 'IKE_SA_INIT (SA, KE=ML-KEM-1024 ek, Ni)',
            bytes: '~1,750+ B',
            rfcRef: 'draft-ipsecme-ikev2-mlkem',
            warning:
              'Exceeds 1,500 B MTU — cannot use RFC 7383 IKEv2 fragmentation; falls back to IP fragmentation',
            sublabel: 'NATs and firewalls frequently drop IP-fragmented UDP packets.',
            detail:
              'RFC 7383 IKEv2 fragmentation only protects encrypted messages. Because IKE_SA_INIT is unencrypted, an oversized pure ML-KEM-1024 message triggers raw IP fragmentation.',
          },
          {
            id: 'p-init-res',
            from: 'resp',
            to: 'init',
            label: 'IKE_SA_INIT (SA, KE=ML-KEM-1024 ct, Nr)',
            bytes: '~1,750+ B',
            rfcRef: 'draft-ipsecme-ikev2-mlkem',
            warning: 'IP fragmentation risk on return path',
            sublabel: 'Ciphertext (1,568 B) plus IKE headers also exceeds typical path MTU.',
          },
          {
            id: 'p-auth',
            from: 'init',
            to: 'resp',
            label: 'IKE_AUTH (SK{IDi, CERT, AUTH, SAi2})',
            encrypted: true,
            rfcRef: 'RFC 7296',
            sublabel: 'Encrypted only if both unencrypted IKE_SA_INIT messages survived transit.',
          },
        ],
      },
      {
        id: 'classical',
        label: 'Classical IKEv2 (Baseline)',
        summary:
          'Two-phase RFC 7296 exchange using classical Diffie-Hellman (quantum-vulnerable to HNDL).',
        messages: [
          {
            id: 'c-init-req',
            from: 'init',
            to: 'resp',
            label: 'IKE_SA_INIT (SA, KE=ECDH, Ni)',
            bytes: '~400 B',
            rfcRef: 'RFC 7296',
            sublabel: 'Initiator sends classical DH public value and nonce.',
          },
          {
            id: 'c-init-res',
            from: 'resp',
            to: 'init',
            label: 'IKE_SA_INIT (SA, KE=ECDH, Nr)',
            bytes: '~400 B',
            rfcRef: 'RFC 7296',
            warning: 'Recorded classical KE is vulnerable to Harvest Now, Decrypt Later',
          },
          {
            id: 'c-auth',
            from: 'init',
            to: 'resp',
            label: 'IKE_AUTH (SK{IDi, AUTH})',
            encrypted: true,
            rfcRef: 'RFC 7296',
            sublabel: 'Authenticates peers and establishes ESP Child SA.',
          },
        ],
      },
    ]}
    note="Byte sizes are teaching-model totals illustrating MTU boundaries (RFC 7296, RFC 7383, RFC 9370, FIPS 203)."
    source="RFC 7296, RFC 7383, RFC 9242, RFC 9370, draft-ietf-ipsecme-ikev2-mlkem"
  />
)
