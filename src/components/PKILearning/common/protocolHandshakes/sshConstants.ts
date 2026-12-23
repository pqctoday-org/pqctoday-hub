// SPDX-License-Identifier: AGPL-3.0-only
import { formatBytes } from '@/lib/format'
export type SSHKexAlgorithm =
  | 'curve25519-sha256'
  | 'sntrup761x25519-sha512'
  | 'mlkem768x25519-sha256'
  | 'mlkem768nistp256-sha256'
  | 'mlkem1024nistp384-sha384'
  | 'mlkem512-sha256'
  | 'mlkem768-sha256'
  | 'mlkem1024-sha384'

export interface SSHKexConfig {
  id: SSHKexAlgorithm
  label: string
  description: string
  classicalComponent: string | null
  pqcComponent: string | null
  hashFunction: string
  opensshVersion: string
  rfcOrDraft: string
  quantumSafe: boolean
}

export interface SSHKexSizes {
  id: SSHKexAlgorithm
  clientKexInitBytes: number
  serverKexInitBytes: number
  clientKexDHInitBytes: number
  serverKexDHReplyBytes: number
  publicKeyBytes: number
  ciphertextOrShareBytes: number
  sharedSecretBytes: number
  totalHandshakeBytes: number
}

export const SSH_KEX_ALGORITHMS: SSHKexConfig[] = [
  {
    id: 'curve25519-sha256',
    label: 'curve25519-sha256',
    description:
      'Classical Curve25519 ECDH key exchange (RFC 8731). The default in OpenSSH from 6.5 until 9.0 (April 2022), when a post-quantum hybrid replaced it; still offered for older peers. First named curve25519-sha256@libssh.org, this name since 7.4. Fast and widely deployed, but vulnerable to quantum computers.',
    classicalComponent: 'X25519 (Curve25519 ECDH)',
    pqcComponent: null,
    hashFunction: 'SHA-256',
    opensshVersion: '6.5+',
    rfcOrDraft: 'RFC 8731',
    quantumSafe: false,
  },
  {
    id: 'sntrup761x25519-sha512',
    label: 'sntrup761x25519-sha512',
    description:
      'Hybrid NTRU Prime + X25519 key exchange. Available since OpenSSH 8.5, default KEX in OpenSSH 9.0–9.9 (superseded as default by mlkem768x25519-sha256 in OpenSSH 10.0). Uses the Streamlined NTRU Prime lattice-based KEM combined with X25519.',
    classicalComponent: 'X25519 (Curve25519 ECDH)',
    pqcComponent: 'sntrup761 (Streamlined NTRU Prime)',
    hashFunction: 'SHA-512',
    opensshVersion: '8.5+ (default in 9.0–9.9)',
    rfcOrDraft: 'RFC 9941 (Apr 2026)',
    quantumSafe: true,
  },
  {
    id: 'mlkem768x25519-sha256',
    label: 'mlkem768x25519-sha256',
    description:
      'Hybrid ML-KEM-768 + X25519 key exchange. Added in OpenSSH 9.9 (September 2024) and made the default KEX in OpenSSH 10.0 (April 2025). Combines ML-KEM (FIPS 203, standardized by NIST) with X25519; OpenSSH describes it as considered safe against attack by quantum computers and guaranteed to be no less strong than curve25519-sha256.',
    classicalComponent: 'X25519 (Curve25519 ECDH)',
    pqcComponent: 'ML-KEM-768 (FIPS 203)',
    hashFunction: 'SHA-256',
    opensshVersion: '9.9+ (default in 10.0+)',
    rfcOrDraft: 'RFC 10042 (Aug 2026)',
    quantumSafe: true,
  },
  {
    id: 'mlkem768nistp256-sha256',
    label: 'mlkem768nistp256-sha256',
    description:
      'Hybrid ML-KEM-768 + NIST P-256 key exchange, for sites that must use a NIST curve. OpenSSH 10.6p2 implements it but leaves it out of its default list, so an administrator has to add it to KexAlgorithms.',
    classicalComponent: 'ECDH on NIST P-256',
    pqcComponent: 'ML-KEM-768 (FIPS 203)',
    hashFunction: 'SHA-256',
    opensshVersion: '10.6p2 (off by default)',
    rfcOrDraft: 'RFC 10042 (Aug 2026)',
    quantumSafe: true,
  },
  {
    id: 'mlkem1024nistp384-sha384',
    label: 'mlkem1024nistp384-sha384',
    description:
      'Hybrid ML-KEM-1024 + NIST P-384 key exchange, the largest of the three RFC 10042 methods. OpenSSH 10.6p2 does not implement it.',
    classicalComponent: 'ECDH on NIST P-384',
    pqcComponent: 'ML-KEM-1024 (FIPS 203)',
    hashFunction: 'SHA-384',
    opensshVersion: 'Not in 10.6p2',
    rfcOrDraft: 'RFC 10042 (Aug 2026)',
    quantumSafe: true,
  },
  {
    id: 'mlkem512-sha256',
    label: 'mlkem512-sha256',
    description:
      'ML-KEM-512 alone, with no classical exchange behind it. Defined in an Internet-Draft, not a standard.',
    classicalComponent: null,
    pqcComponent: 'ML-KEM-512 (FIPS 203)',
    hashFunction: 'SHA-256',
    opensshVersion: 'Not in 10.6p2',
    rfcOrDraft: 'draft-harrison-sshm-mlkem-04',
    quantumSafe: true,
  },
  {
    id: 'mlkem768-sha256',
    label: 'mlkem768-sha256',
    description:
      'ML-KEM-768 alone, with no classical exchange behind it. Defined in an Internet-Draft, not a standard.',
    classicalComponent: null,
    pqcComponent: 'ML-KEM-768 (FIPS 203)',
    hashFunction: 'SHA-256',
    opensshVersion: 'Not in 10.6p2',
    rfcOrDraft: 'draft-harrison-sshm-mlkem-04',
    quantumSafe: true,
  },
  {
    id: 'mlkem1024-sha384',
    label: 'mlkem1024-sha384',
    description:
      'ML-KEM-1024 alone, with no classical exchange behind it. Defined in an Internet-Draft; the draft CNSA 2.0 profile for SSH requires this method.',
    classicalComponent: null,
    pqcComponent: 'ML-KEM-1024 (FIPS 203)',
    hashFunction: 'SHA-384',
    opensshVersion: 'Not in 10.6p2',
    rfcOrDraft: 'draft-harrison-sshm-mlkem-04',
    quantumSafe: true,
  },
]

export const SSH_KEX_SIZES: SSHKexSizes[] = [
  {
    id: 'curve25519-sha256',
    clientKexInitBytes: 220,
    serverKexInitBytes: 220,
    clientKexDHInitBytes: 44,
    serverKexDHReplyBytes: 500,
    publicKeyBytes: 32,
    ciphertextOrShareBytes: 32,
    sharedSecretBytes: 32,
    totalHandshakeBytes: 984,
  },
  {
    id: 'sntrup761x25519-sha512',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    // Same packet framing as the other rows: share + 12 B, reply = share + 468 B.
    clientKexDHInitBytes: 1202,
    serverKexDHReplyBytes: 1539,
    publicKeyBytes: 1190,
    ciphertextOrShareBytes: 1071, // 1039 B sntrup761 ciphertext + 32 B X25519
    sharedSecretBytes: 64,
    totalHandshakeBytes: 3221,
  },
  {
    id: 'mlkem768x25519-sha256',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    clientKexDHInitBytes: 1228,
    serverKexDHReplyBytes: 1588,
    publicKeyBytes: 1216,
    ciphertextOrShareBytes: 1120,
    sharedSecretBytes: 64,
    totalHandshakeBytes: 3296,
  },
  // Shares: ML-KEM key or ciphertext (FIPS 203), plus an uncompressed P-256 (65 B) or
  // P-384 (97 B) point for the hybrids. Secrets: 32 B ML-KEM, plus 32 B or 48 B of ECDH.
  {
    id: 'mlkem768nistp256-sha256',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    clientKexDHInitBytes: 1261,
    serverKexDHReplyBytes: 1621,
    publicKeyBytes: 1249,
    ciphertextOrShareBytes: 1153,
    sharedSecretBytes: 64,
    totalHandshakeBytes: 3362,
  },
  {
    id: 'mlkem1024nistp384-sha384',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    clientKexDHInitBytes: 1677,
    serverKexDHReplyBytes: 2133,
    publicKeyBytes: 1665,
    ciphertextOrShareBytes: 1665,
    sharedSecretBytes: 80,
    totalHandshakeBytes: 4290,
  },
  {
    id: 'mlkem512-sha256',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    clientKexDHInitBytes: 812,
    serverKexDHReplyBytes: 1236,
    publicKeyBytes: 800,
    ciphertextOrShareBytes: 768,
    sharedSecretBytes: 32,
    totalHandshakeBytes: 2528,
  },
  {
    id: 'mlkem768-sha256',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    clientKexDHInitBytes: 1196,
    serverKexDHReplyBytes: 1556,
    publicKeyBytes: 1184,
    ciphertextOrShareBytes: 1088,
    sharedSecretBytes: 32,
    totalHandshakeBytes: 3232,
  },
  {
    id: 'mlkem1024-sha384',
    clientKexInitBytes: 240,
    serverKexInitBytes: 240,
    clientKexDHInitBytes: 1580,
    serverKexDHReplyBytes: 2036,
    publicKeyBytes: 1568,
    ciphertextOrShareBytes: 1568,
    sharedSecretBytes: 32,
    totalHandshakeBytes: 4096,
  },
]

/** The draft-harrison-sshm-mlkem methods: ML-KEM with no classical exchange. */
export function isMlkemOnly(kex: SSHKexAlgorithm): boolean {
  return /^mlkem\d+-sha\d+$/.test(kex)
}

export interface SSHHandshakeStep {
  id: string
  label: string
  direction: 'client' | 'server'
  description: string
}

/** Host and user key types the simulator can show. Sizes are raw key and signature bytes. */
export type SSHAuthKeyType =
  'ssh-ed25519' | 'ssh-mldsa-44' | 'ssh-mldsa-65' | 'ssh-mldsa-87' | 'ssh-mldsa44-ed25519'

export interface SSHAuthKeyConfig {
  id: SSHAuthKeyType
  publicKeyBytes: number
  signatureBytes: number
  spec: string
  quantumSafe: boolean
  note: string
}

export const SSH_AUTH_KEY_TYPES: SSHAuthKeyConfig[] = [
  {
    id: 'ssh-ed25519',
    publicKeyBytes: 32,
    signatureBytes: 64,
    spec: 'RFC 8709',
    quantumSafe: false,
    note: "Classical elliptic curve signature key with a 32-byte public key and 64-byte signature; OpenSSH's default generated key type.",
  },
  {
    id: 'ssh-mldsa-44',
    publicKeyBytes: 1312,
    signatureBytes: 2420,
    spec: 'draft-sfluhrer-ssh-mldsa-08',
    quantumSafe: true,
    note: 'Standalone ML-DSA-44 key (NIST Category 2, 1312-byte public key, 2420-byte signature) from Internet-Draft draft-sfluhrer-ssh-mldsa-08; not listed in OpenSSH through 10.6p2.',
  },
  {
    id: 'ssh-mldsa-65',
    publicKeyBytes: 1952,
    signatureBytes: 3309,
    spec: 'draft-sfluhrer-ssh-mldsa-08',
    quantumSafe: true,
    note: 'Standalone ML-DSA-65 key (NIST Category 3, 1952-byte public key, 3309-byte signature) from Internet-Draft draft-sfluhrer-ssh-mldsa-08; not listed in OpenSSH through 10.6p2.',
  },
  {
    id: 'ssh-mldsa-87',
    publicKeyBytes: 2592,
    signatureBytes: 4627,
    spec: 'draft-sfluhrer-ssh-mldsa-08',
    quantumSafe: true,
    note: 'Standalone ML-DSA-87 key (NIST Category 5, 2592-byte public key, 4627-byte signature) from Internet-Draft draft-sfluhrer-ssh-mldsa-08; required by CNSA 2.0 profile draft.',
  },
  {
    id: 'ssh-mldsa44-ed25519',
    publicKeyBytes: 1344,
    signatureBytes: 2484,
    spec: 'draft-ietf-sshm-composite-sigs-03',
    quantumSafe: true,
    note: 'Composite ML-DSA-44 plus Ed25519 key (1344-byte public key, 2484-byte signature) from draft-ietf-sshm-composite-sigs-03; enabled in OpenSSH 10.6 (2026-10-06).',
  },
]

/**
 * The handshake as the chosen key exchange's own specification names it:
 * RFC 10042 calls messages 30 and 31 KEX_HYBRID for the ML-KEM hybrids, the
 * ML-KEM-only draft calls them KEX_KEM, and RFC 8731 and RFC 9941 keep KEX_ECDH. The two user authentication steps
 * (RFC 4252) follow the key exchange.
 */
export function sshHandshakeSteps(kex: SSHKexAlgorithm): SSHHandshakeStep[] {
  const mlkemOnly = isMlkemOnly(kex)
  const hybridNames = kex.startsWith('mlkem') && !mlkemOnly
  const messages = mlkemOnly
    ? 'SSH_MSG_KEX_KEM'
    : hybridNames
      ? 'SSH_MSG_KEX_HYBRID'
      : 'SSH_MSG_KEX_ECDH'
  return [
    {
      id: 'version',
      label: 'Protocol Version Exchange',
      direction: 'client',
      description: 'Client and server exchange SSH-2.0 version strings.',
    },
    {
      id: 'kex-init',
      label: 'SSH_MSG_KEXINIT',
      direction: 'client',
      description:
        'Client sends supported KEX algorithms, host key types, ciphers, MACs, and compression.',
    },
    {
      id: 'kex-init-reply',
      label: 'SSH_MSG_KEXINIT',
      direction: 'server',
      description: 'Server sends its supported algorithms. Both sides select the best match.',
    },
    {
      id: 'kex-dh-init',
      label: `${messages}_INIT`,
      direction: 'client',
      description: mlkemOnly
        ? 'The client sends C_INIT, which is its ephemeral ML-KEM public key (C_PK). There is no classical share.'
        : hybridNames
          ? 'The client sends C_INIT, concatenating its ephemeral ML-KEM public key (C_PK2) followed by its ephemeral classical ECDH public key (C_PK1).'
          : `The client sends its ephemeral public value Q_C, which is ${formatBytes(32)} for X25519 alone or ${formatBytes(1158)} of sntrup761 public key concatenated with ${formatBytes(32)} of X25519.`,
    },
    {
      id: 'kex-dh-reply',
      label: `${messages}_REPLY`,
      direction: 'server',
      description:
        kex === 'curve25519-sha256'
          ? 'Server sends its host key, ephemeral public share, and exchange hash signature.'
          : mlkemOnly
            ? 'The server sends its host public key K_S, S_REPLY (the ML-KEM ciphertext S_CT), and its signature on the exchange hash.'
            : 'The server sends its host public key K_S, its ephemeral reply (KEM ciphertext concatenated with its classical public key), and its signature on the exchange hash.',
    },
    {
      id: 'newkeys',
      label: 'SSH_MSG_NEWKEYS',
      direction: 'client',
      description: 'Both sides switch to the negotiated encryption keys. Key exchange complete.',
    },
    {
      id: 'userauth-request',
      label: 'SSH_MSG_USERAUTH_REQUEST',
      direction: 'client',
      description:
        'In SSH_MSG_USERAUTH_REQUEST with the "publickey" method, the client sends its public key blob and a private key signature over the session identifier and the request fields.',
    },
    {
      id: 'userauth-success',
      label: 'SSH_MSG_USERAUTH_SUCCESS',
      direction: 'server',
      description:
        'The server sends SSH_MSG_USERAUTH_SUCCESS once when authentication is complete, and then starts the requested service.',
    },
  ]
}
