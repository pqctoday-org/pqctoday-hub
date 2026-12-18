// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { VpnRunProof } from './VpnRunProof'
import type { StrongSwanLog } from '@/wasm/strongswan/bridge'

const L = (role: 'initiator' | 'responder', text: string): StrongSwanLog => ({
  level: 'info',
  role,
  text,
})
const ppk = {
  enabled: true,
  id: 'p1',
  initiatorHasSecret: true,
  responderHasSecret: true,
  required: true,
}
const rekey = { enabled: false, secs: 5 }
const states = () =>
  ['initiator', 'responder'].map((r) =>
    screen.getByTestId(`vpn-proof-ppk-${r}`).getAttribute('data-state')
  )

describe('VpnRunProof', () => {
  it('shows no green PPK row when the PPK was loaded but the exchange was refused', () => {
    render(
      <VpnRunProof
        logs={[
          L('initiator', "using PPK for PPK_ID 'p1'"),
          L('responder', "using PPK for PPK_ID 'p1'"),
          L('responder', "tried 1 shared key for '%any' - 'x', but MAC mismatched"),
        ]}
        ppk={ppk}
        rekey={rekey}
        hybrid={false}
      />
    )
    expect(states()).toEqual(['bad', 'bad'])
    expect(screen.getByTestId('vpn-proof-ppk-responder').textContent).toMatch(
      /Loaded the PPK .* but the exchange was refused/
    )
  })

  it('shows the refusal when the responder logged established before the initiator rejected it', () => {
    render(
      <VpnRunProof
        logs={[
          L('responder', "using PPK for PPK_ID 'p1'"),
          L('responder', 'IKE_SA wasm[1] established between a...b'),
          L('initiator', "using PPK for PPK_ID 'p1'"),
          L('initiator', 'signature validation failed'),
        ]}
        ppk={ppk}
        rekey={rekey}
        hybrid={false}
      />
    )
    expect(screen.getByTestId('vpn-proof-refusal')).toBeTruthy()
    expect(states()).toEqual(['bad', 'bad'])
  })

  it('needs the right PPK id and an established IKE_SA on both peers for green', () => {
    const est = (r: 'initiator' | 'responder') => L(r, 'IKE_SA wasm[1] established between a...b')
    const { rerender } = render(
      <VpnRunProof
        logs={[
          L('initiator', "using PPK for PPK_ID 'other'"),
          L('responder', "using PPK for PPK_ID 'other'"),
          est('initiator'),
          est('responder'),
        ]}
        ppk={ppk}
        rekey={rekey}
        hybrid={false}
      />
    )
    expect(states()).toEqual(['pending', 'pending'])
    rerender(
      <VpnRunProof
        logs={[
          L('initiator', "using PPK for PPK_ID 'p1'"),
          L('responder', "using PPK for PPK_ID 'p1'"),
          est('initiator'),
          est('responder'),
        ]}
        ppk={ppk}
        rekey={rekey}
        hybrid={false}
      />
    )
    expect(states()).toEqual(['ok', 'ok'])
  })
})
