// SPDX-License-Identifier: AGPL-3.0-only
import type {
  IKEv2Mode,
  KemSize,
} from '@/components/PKILearning/common/protocolHandshakes/ikev2Constants'

/**
 * The algorithms around the ML-KEM choice: the workshop's own default (ECP-256, AES-256-CBC,
 * SHA-256), or the ones the CNSA 2.0 profile for IPsec allows (draft-guthrie-cnsa2-ipsec-profile:
 * P-384 first, AES-256-GCM, SHA-384).
 */
export type IkeSuite = 'default' | 'cnsa2'

/** The proposal string charon negotiates. Hybrid: classical group first, ML-KEM as Additional KE 1. */
export function ikeProposal(mode: IKEv2Mode, size: KemSize, suite: IkeSuite = 'default'): string {
  const base = suite === 'cnsa2' ? 'aes256gcm16-prfsha384' : 'aes256-sha256'
  const group = suite === 'cnsa2' ? 'ecp384' : 'ecp256'
  if (mode === 'classical') return `${base}-${group}`
  if (mode === 'pure-pqc') return `${base}-mlkem${size}`
  return `${base}-${group}-ke1_mlkem${size}`
}

/** The classical curve of a suite, as shown to the learner. */
export function classicalGroupLabel(suite: IkeSuite = 'default'): string {
  return suite === 'cnsa2' ? 'ECP-384' : 'ECP-256'
}

/**
 * The IPsec (ESP) algorithm every run negotiates: AES-256-GCM with a 16 B tag. It is the engine's
 * default, so no choice on the page changes it.
 */
export const ESP_PROPOSAL = 'aes256gcm16'

/** `ok` null: the rule is real but this workshop cannot show it, so the list says so. */
export interface CnsaCheck {
  label: string
  requirement: string
  ok: boolean | null
}

/** Compares the current choices with the algorithms the CNSA 2.0 IPsec profile draft names. */
export function cnsaChecks(choices: {
  mode: IKEv2Mode
  size: KemSize
  suite: IkeSuite
  initiatorAuth: string
  responderAuth: string
  /** IKEv2 fragmentation (RFC 7383) is switched on. */
  fragmentation: boolean
  /** Bytes of the post-quantum pre-shared key, when one is used. */
  ppkBytes?: number
}): CnsaCheck[] {
  const cnsa = choices.suite === 'cnsa2'
  return [
    { label: 'IKE encryption', requirement: 'AES-256-GCM', ok: cnsa },
    { label: 'IKE key derivation', requirement: 'HMAC-SHA-384 or HMAC-SHA-512', ok: cnsa },
    {
      label: 'First key exchange (IKE_SA_INIT)',
      requirement: 'P-384, or a 3072- or 4096-bit MODP group',
      ok: cnsa && choices.mode === 'hybrid',
    },
    {
      label: 'Additional key exchange (IKE_INTERMEDIATE)',
      requirement: 'ML-KEM-1024, and no further key exchange',
      ok: choices.mode === 'hybrid' && choices.size === 1024,
    },
    {
      label: 'IKEv2 fragmentation',
      requirement: 'Announced by both peers',
      ok: choices.fragmentation,
    },
    {
      label: 'Authentication, both peers',
      requirement: 'ML-DSA-87 certificates',
      ok: choices.initiatorAuth === 'ML-DSA-87' && choices.responderAuth === 'ML-DSA-87',
    },
    {
      label: 'IPsec (ESP) encryption',
      requirement: 'AES-256-GCM, which every run here uses',
      ok: true,
    },
    ...(choices.ppkBytes === undefined
      ? []
      : [
          {
            label: 'Pre-shared key (optional)',
            requirement: 'At least 256 bits; RFC 9867 preferred, RFC 8784 allowed',
            ok: choices.ppkBytes >= 32,
          },
        ]),
    {
      label: 'Certificates',
      requirement: 'X.509 under the CNSA 2.0 certificate profile',
      ok: null,
    },
  ]
}
