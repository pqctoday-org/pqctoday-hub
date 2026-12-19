// SPDX-License-Identifier: AGPL-3.0-only
import type {
  IKEv2Mode,
  KemSize,
} from '@/components/PKILearning/modules/VPNSSHModule/data/ikev2Constants'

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
 * The IPsec (ESP) algorithms every run negotiates. The engine sets them itself, so no choice on the
 * page changes them: AES-256-CBC with HMAC-SHA-256.
 */
export const ESP_PROPOSAL = 'aes256-sha256'

export interface CnsaCheck {
  label: string
  requirement: string
  ok: boolean
}

/** Compares the current choices with the algorithms the CNSA 2.0 IPsec profile draft names. */
export function cnsaChecks(choices: {
  mode: IKEv2Mode
  size: KemSize
  suite: IkeSuite
  initiatorAuth: string
  responderAuth: string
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
      requirement: 'ML-KEM-1024',
      ok: choices.mode === 'hybrid' && choices.size === 1024,
    },
    {
      label: 'Authentication, both peers',
      requirement: 'ML-DSA-87 certificates',
      ok: choices.initiatorAuth === 'ML-DSA-87' && choices.responderAuth === 'ML-DSA-87',
    },
    {
      label: 'IPsec (ESP) encryption',
      requirement: 'AES-256-GCM; this build always uses AES-256-CBC with HMAC-SHA-256',
      ok: false,
    },
  ]
}
