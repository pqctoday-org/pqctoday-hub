// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The CNSA 2.0 profile for SSH (draft-becker-cnsa2-ssh-profile-08, 3 December 2026, an
 * Independent Submission), as a checklist next to the simulator's choices. It is the SSH
 * counterpart of `cnsaChecks` in ../vpn/ikeSuite.ts.
 */
export const SSH_PRESETS = ['cnsa2'] as const
export type SshPreset = (typeof SSH_PRESETS)[number]

/**
 * `ok` true or false: the simulator can compare this rule with what is selected.
 * `ok` null: the rule is real but nothing in this simulator shows it, so the list says so.
 */
export interface SshCnsaCheck {
  label: string
  requirement: string
  ok: boolean | null
}

/** Hash of the exchange hash H, from the method name: RFC 10042, RFC 9941 and the ML-KEM draft. */
function exchangeHash(kex: string): string {
  return /-(sha\d+)$/.exec(kex.replace(/@.*$/, ''))?.[1] ?? ''
}

/** Compares the selected algorithms with the rules of the CNSA 2.0 SSH profile draft. */
export function sshCnsaChecks(choices: { kex: string; hostKey: string }): SshCnsaCheck[] {
  const mldsa87 = choices.hostKey === 'ssh-mldsa-87'
  return [
    {
      label: 'Key exchange',
      requirement: 'mlkem1024-sha384 only, first in the list',
      ok: choices.kex === 'mlkem1024-sha384',
    },
    {
      label: 'Exchange hash',
      requirement: 'SHA-384 or SHA-512',
      ok: ['sha384', 'sha512'].includes(exchangeHash(choices.kex)),
    },
    { label: 'Host key', requirement: 'ML-DSA-87 (ssh-mldsa-87)', ok: mldsa87 },
    {
      label: 'User public key',
      requirement: 'ML-DSA-87; the run uses the same key type as the host',
      ok: mldsa87,
    },
    {
      label: 'Session cipher',
      requirement: 'AES-256-GCM with a 16-byte tag',
      ok: null,
    },
    {
      label: 'Host key trust',
      requirement: 'A certificate or another secure check; no trust on first use',
      ok: null,
    },
    { label: 'Rekey', requirement: 'Keep the same cipher', ok: null },
  ]
}
