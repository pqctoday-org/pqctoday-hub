// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { SSHHostKeyMigrator } from './SSHHostKeyMigrator'

describe('SSH host key step', () => {
  it('gives the composite key command that OpenSSH 10.6 supports', () => {
    const { container } = render(<SSHHostKeyMigrator />)
    expect(container.textContent).toContain('sudo ssh-keygen -t mldsa44-ed25519')
    expect(container.textContent).toContain('draft-ietf-sshm-composite-sigs-04')
  })
})
