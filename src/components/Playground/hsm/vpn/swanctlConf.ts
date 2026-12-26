// SPDX-License-Identifier: AGPL-3.0-only
//
// Writes the workshop's current choices as a strongSwan swanctl.conf. The legacy ipsec.conf has
// no setting for a post-quantum pre-shared key, so this is the file that carries all of them.

import { ESP_PROPOSAL } from './ikeSuite'

export interface SwanctlInput {
  role: 'initiator' | 'responder'
  proposal: string
  authMode: 'psk' | 'dual'
  allowFragmentation: boolean
  psk: string
  /** This peer's PPK; no secret means this peer has no PPK. */
  ppk?: { id: string; secret: string; required: boolean }
  /** Timed rekey, started by the initiator. */
  rekey?: { ikeSecs: number; childSecs: number }
}

const quote = (v: string) => `"${v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`

export function buildSwanctlConf(c: SwanctlInput): string {
  const initiator = c.role === 'initiator'
  const [self, peer] = initiator ? ['192.168.0.1', '192.168.0.2'] : ['192.168.0.2', '192.168.0.1']
  const peerRole = initiator ? 'responder' : 'initiator'
  const hasPpk = !!c.ppk?.secret
  const rekey = initiator ? c.rekey : undefined
  const auth = (address: string, cert: string) =>
    c.authMode === 'psk'
      ? [`      auth = psk`, `      id = ${address}`]
      : [`      auth = pubkey`, `      certs = ${cert}.crt`]

  const lines = [
    'connections {',
    '  workshop {',
    '    version = 2',
    `    local_addrs = ${self}`,
    `    remote_addrs = ${peer}`,
    `    proposals = ${c.proposal}`,
    `    fragmentation = ${c.allowFragmentation ? 'yes' : 'no'}`,
    ...(hasPpk
      ? [
          '    # Post-quantum pre-shared key (RFC 8784)',
          `    ppk_id = ${quote(c.ppk!.id)}`,
          `    ppk_required = ${c.ppk!.required ? 'yes' : 'no'}`,
        ]
      : []),
    ...(rekey ? [`    rekey_time = ${rekey.ikeSecs}s`, '    rand_time = 0s'] : []),
    '    local {',
    ...auth(self, c.role),
    '    }',
    '    remote {',
    ...auth(peer, peerRole),
    '    }',
    '    children {',
    '      workshop {',
    `        local_ts = ${self}/32`,
    `        remote_ts = ${peer}/32`,
    `        esp_proposals = ${ESP_PROPOSAL}`,
    ...(rekey ? [`        rekey_time = ${rekey.childSecs}s`, '        rand_time = 0s'] : []),
    `        start_action = ${initiator ? 'start' : 'trap'}`,
    '      }',
    '    }',
    '  }',
    '}',
  ]
  const secrets = [
    ...(c.authMode === 'psk'
      ? ['  ike-workshop {', `    id = ${peer}`, `    secret = ${quote(c.psk)}`, '  }']
      : []),
    ...(hasPpk
      ? [
          '  ppk-workshop {',
          `    id = ${quote(c.ppk!.id)}`,
          `    secret = ${quote(c.ppk!.secret)}`,
          '  }',
        ]
      : []),
  ]
  if (secrets.length) lines.push('', 'secrets {', ...secrets, '}')
  return lines.join('\n') + '\n'
}
