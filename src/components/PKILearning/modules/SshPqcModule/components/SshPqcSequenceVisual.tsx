// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ProtocolSequenceDiagram } from '@/components/grammar'

export const SshPqcSequenceVisual: FC = () => (
  <ProtocolSequenceDiagram
    title="SSH Hybrid Handshake & Dual Signature Layers (RFC 10042 + OpenSSH 10.6)"
    description="Switch between Hybrid KEX Only (OpenSSH 10.0 default) and Hybrid KEX + Hybrid Signatures (OpenSSH 10.6+) to see why SSH key exchange, server host keys, and user login keys migrate separately."
    variantLabel="SSH migration stage"
    defaultVariantId="kex-and-sig"
    actors={[
      { id: 'client', label: 'SSH Client', sublabel: 'OpenSSH / PuTTY', tone: 'info' },
      { id: 'server', label: 'SSH Server', sublabel: 'sshd', tone: 'neutral' },
    ]}
    variants={[
      {
        id: 'kex-and-sig',
        label: 'Hybrid KEX + Hybrid Auth (OpenSSH 10.6+)',
        summary:
          'Protects both recorded traffic (mlkem768x25519-sha256) and active MITM impersonation across both SSH signature layers.',
        messages: [
          {
            id: 's1',
            from: 'client',
            to: 'server',
            label: 'SSH_MSG_KEXINIT',
            rfcRef: 'RFC 4253',
            sublabel:
              'Offers mlkem768x25519-sha256 and ssh-mldsa44-ed25519 over TCP (no UDP MTU split).',
          },
          {
            id: 's2',
            from: 'client',
            to: 'server',
            label: 'SSH_MSG_KEX_HYBRID_INIT (ML-KEM-768 ek ‖ X25519 pk)',
            bytes: '1,216 B',
            rfcRef: 'RFC 10042',
            sublabel: 'Client sends hybrid encapsulation key + ephemeral X25519 public key.',
            detail:
              'SSH runs over TCP, so the ~3.2 KiB hybrid key exchange requires no protocol-level fragmentation workarounds.',
          },
          {
            id: 's3',
            from: 'server',
            to: 'client',
            label: 'SSH_MSG_KEX_HYBRID_REPLY (ct ‖ X25519 pk + Host Key Sig)',
            bytes: '~1,120 B + sig',
            rfcRef: 'RFC 10042 / OpenSSH 10.6',
            sublabel:
              'Layer 1 Auth: Server signs exchange hash H with its host key (e.g. ssh-mldsa44-ed25519).',
            detail:
              'Server host-key verification happens inside the KEX reply before encryption starts, preventing active MITM impersonation.',
          },
          {
            id: 's4',
            from: 'client',
            to: 'server',
            label: 'SSH_MSG_USERAUTH_REQUEST (User Public Key / SSH CA Sig)',
            encrypted: true,
            rfcRef: 'RFC 4252',
            phaseDivider: 'Hybrid session keys active (NEWKEYS) — HNDL protected',
            sublabel: 'Layer 2 Auth: Client proves user identity inside the encrypted tunnel.',
            detail:
              'User public keys and SSH CA certificates are a separate signature layer from server host keys and can rotate on their own fleet schedule.',
          },
        ],
      },
      {
        id: 'kex-only',
        label: 'Hybrid KEX Only (OpenSSH 10.0–10.5)',
        summary:
          'Stops Harvest Now, Decrypt Later immediately via mlkem768x25519-sha256, while host keys and user keys remain classical (Ed25519 / RSA).',
        messages: [
          {
            id: 'k1',
            from: 'client',
            to: 'server',
            label: 'SSH_MSG_KEX_HYBRID_INIT (mlkem768x25519-sha256)',
            bytes: '1,216 B',
            rfcRef: 'RFC 10042',
            sublabel:
              'Default in OpenSSH 10.0+ (April 2025); WarnWeakCrypto logs classical fallbacks.',
          },
          {
            id: 'k2',
            from: 'server',
            to: 'client',
            label: 'SSH_MSG_KEX_HYBRID_REPLY + Classical Host Key Sig',
            bytes: '~1,120 B + 64 B',
            warning: 'Layer 1 Auth still classical (Ed25519 / RSA) — migrate before CRQC',
            sublabel: 'Session traffic is HNDL-safe; host key signature still awaits PQC rollout.',
          },
          {
            id: 'k3',
            from: 'client',
            to: 'server',
            label: 'SSH_MSG_USERAUTH_REQUEST (Classical User Key)',
            encrypted: true,
            warning: 'Layer 2 Auth still classical — rotate user keys / SSH CA separately',
            rfcRef: 'RFC 4252',
            sublabel: 'Encrypted under hybrid session keys; user auth signature remains classical.',
          },
        ],
      },
    ]}
    source="RFC 4252, RFC 4253, RFC 10042 (August 2026), OpenSSH 10.0 / 10.6 release notes"
  />
)
