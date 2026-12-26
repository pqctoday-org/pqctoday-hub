// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { SSH_CNSA2_PRESET } from '@/wasm/openssh'
import { sshCnsaChecks } from './cnsaProfile'
import { SshCnsaChecklist } from './SshCnsaChecklist'

const differs = (kex: string, hostKey: string) =>
  sshCnsaChecks({ kex, hostKey })
    .filter((c) => c.ok === false)
    .map((c) => c.label)

describe('CNSA 2.0 profile for SSH', () => {
  it('the preset meets every rule the simulator can compare', () => {
    expect(differs(SSH_CNSA2_PRESET.kex, SSH_CNSA2_PRESET.hostKey)).toEqual([])
  })
  it('the OpenSSH default hybrid differs in key exchange and exchange hash', () => {
    expect(differs('mlkem768x25519-sha256', 'ssh-mldsa-87')).toEqual([
      'Key exchange',
      'Exchange hash',
    ])
  })
  it('a hybrid with ML-KEM-1024 still differs, although its hash is allowed', () => {
    expect(differs('mlkem1024nistp384-sha384', 'ssh-mldsa-87')).toEqual(['Key exchange'])
    expect(differs('sntrup761x25519-sha512@openssh.com', 'ssh-mldsa-87')).toEqual(['Key exchange'])
  })
  it('only ML-DSA-87 passes for host and user keys', () => {
    for (const key of ['ssh-mldsa-65', 'ssh-mldsa44-ed25519', 'ssh-ed25519']) {
      expect(differs('mlkem1024-sha384', key)).toEqual(['Host key', 'User public key'])
    }
  })
  it('shows rules it cannot check as not shown, never as a match', () => {
    render(<SshCnsaChecklist kex="mlkem1024-sha384" hostKey="ssh-mldsa-87" />)
    const rows = within(screen.getByTestId('ssh-cnsa-checks')).getAllByRole('listitem')
    expect(rows.map((r) => r.dataset.state)).toEqual([
      'match',
      'match',
      'match',
      'match',
      'not-shown',
      'not-shown',
      'not-shown',
    ])
  })
})
