// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'

// Capture every zip.file() call and the saveAs invocation without touching
// real zip/binary machinery (jsdom has no Blob download path anyway).
const { zipState, saveAsMock } = vi.hoisted(() => ({
  zipState: {
    files: new Map<string, string>(),
    generateCalls: 0,
  },
  saveAsMock: vi.fn(),
}))

vi.mock('jszip', () => ({
  default: class FakeJSZip {
    file(path: string, content: string) {
      zipState.files.set(path, content)
      return this
    }
    async generateAsync() {
      zipState.generateCalls += 1
      return new Blob(['fake-zip'])
    }
  },
}))

vi.mock('file-saver', () => ({
  saveAs: saveAsMock,
}))

import { exportVpnConfigBundle, type VpnConfigExport } from './configExport'

const baseCfg: VpnConfigExport = {
  mode: 'hybrid',
  authMode: 'psk',
  mtu: 1500,
  allowFragmentation: true,
  clientAlg: 'ML-DSA',
  clientSize: '65',
  clientClassAlg: 'RSA-2048',
  serverAlg: 'ML-DSA',
  serverSize: '65',
  serverClassAlg: 'RSA-2048',
  clientPsk: 'client-psk-secret',
  serverPsk: 'server-psk-secret',
  initiatorProposal: 'aes256-sha256-ecp256-ke1_mlkem768',
  responderProposal: 'aes256-sha256-ecp256-ke1_mlkem768',
  strongswanConfInit: '# strongswan.conf (initiator)',
  strongswanConfResp: '# strongswan.conf (responder)',
  ipsecConfInit: '# ipsec.conf (initiator)',
  ipsecConfResp: '# ipsec.conf (responder)',
}

describe('exportVpnConfigBundle', () => {
  it.each(['classical', 'pure-pqc', 'hybrid'] as const)(
    'README describes the selected %s proposal without attesting custom negotiation',
    async (mode) => {
      await exportVpnConfigBundle({ ...baseCfg, mode })
      const readme = zipState.files.get('README.md')!
      const expected = {
        classical: 'Normal selector proposal: ECP-256 (IKE_SA_INIT)',
        'pure-pqc': 'Normal selector proposal: ML-KEM (selected parameter set) (IKE_SA_INIT)',
        hybrid:
          'Normal selector proposal: ECP-256 (IKE_SA_INIT) + ML-KEM (selected parameter set) (Additional KE 1, IKE_INTERMEDIATE)',
      }
      expect(readme).toContain(Object.entries(expected).find(([key]) => key === mode)?.[1])
      expect(readme).toContain('not proof of a completed negotiation')
      expect(readme).toContain('Custom URL proposal overrides')
      expect(readme).not.toContain('ECP-256 as Additional KE 1')
    }
  )

  beforeEach(() => {
    zipState.files.clear()
    zipState.generateCalls = 0
    saveAsMock.mockClear()
  })

  it('always bundles README + both roles of strongswan.conf / ipsec.conf', async () => {
    await exportVpnConfigBundle(baseCfg)
    expect(zipState.files.has('README.md')).toBe(true)
    // Each config file is prefixed with the status notice as comment lines
    // (2026-09-26): these are the files someone copies to a host, so the
    // notice must be in them and not only in the README they leave behind.
    for (const [rel, body] of [
      ['initiator/strongswan.conf', '# strongswan.conf (initiator)'],
      ['initiator/ipsec.conf', '# ipsec.conf (initiator)'],
      ['responder/strongswan.conf', '# strongswan.conf (responder)'],
      ['responder/ipsec.conf', '# ipsec.conf (responder)'],
    ] as const) {
      const written = zipState.files.get(rel)
      expect(written, rel).toContain(body)
      expect(written, rel).toContain('# PQC Today is an educational and demonstration platform')
    }
  })

  it('PSK mode writes ipsec.secrets for both sides and no certs', async () => {
    await exportVpnConfigBundle(baseCfg)
    expect(zipState.files.get('initiator/ipsec.secrets')).toContain('client-psk-secret')
    expect(zipState.files.get('responder/ipsec.secrets')).toContain('server-psk-secret')
    const certFiles = [...zipState.files.keys()].filter((k) => k.includes('certs/'))
    expect(certFiles).toEqual([])
  })

  it('dual mode places BOTH certs in each side certs/ directory', async () => {
    await exportVpnConfigBundle({
      ...baseCfg,
      authMode: 'dual',
      initiatorCertPem: 'INITIATOR-CERT-PEM',
      responderCertPem: 'RESPONDER-CERT-PEM',
    })

    // Initiator side: own cert + peer cert.
    expect(zipState.files.get('initiator/certs/initiator.crt')).toBe('INITIATOR-CERT-PEM')
    expect(zipState.files.get('initiator/certs/responder.crt')).toBe('RESPONDER-CERT-PEM')
    // Responder side: own cert + peer cert.
    expect(zipState.files.get('responder/certs/responder.crt')).toBe('RESPONDER-CERT-PEM')
    expect(zipState.files.get('responder/certs/initiator.crt')).toBe('INITIATOR-CERT-PEM')
    // No PSK secrets in dual mode.
    expect(zipState.files.has('initiator/ipsec.secrets')).toBe(false)
    expect(zipState.files.has('responder/ipsec.secrets')).toBe(false)
  })

  it('dual mode skips missing certs gracefully', async () => {
    await exportVpnConfigBundle({
      ...baseCfg,
      authMode: 'dual',
      initiatorCertPem: 'INITIATOR-CERT-PEM',
      responderCertPem: null,
    })
    expect(zipState.files.has('initiator/certs/initiator.crt')).toBe(true)
    expect(zipState.files.has('responder/certs/initiator.crt')).toBe(true)
    expect(zipState.files.has('initiator/certs/responder.crt')).toBe(false)
    expect(zipState.files.has('responder/certs/responder.crt')).toBe(false)
  })

  it('README cites current references, not stale drafts', async () => {
    await exportVpnConfigBundle(baseCfg)
    const readme = zipState.files.get('README.md') ?? ''
    expect(readme).not.toContain('ipsecme-ikev2-pqc-ake')
    expect(readme).not.toContain('dilithium-certificates')
    expect(readme).toContain('RFC 9881')
    // ML-KEM IKEv2 Key Exchange Method IDs are IANA-assigned.
    expect(readme).toContain('35/36/37')
    expect(readme).toContain('IANA')
  })

  it('README reflects the selected configuration', async () => {
    await exportVpnConfigBundle({ ...baseCfg, authMode: 'dual' })
    const readme = zipState.files.get('README.md') ?? ''
    expect(readme).toContain('`hybrid`')
    expect(readme).toContain('`dual`')
    expect(readme).toContain('Initiator signature: ML-DSA-65')
    expect(readme).toContain('MTU: 1500')
  })

  it('saves the zip with a mode/auth-stamped filename', async () => {
    await exportVpnConfigBundle({ ...baseCfg, mode: 'pure-pqc', authMode: 'psk' })
    expect(zipState.generateCalls).toBe(1)
    expect(saveAsMock).toHaveBeenCalledTimes(1)
    const [, filename] = saveAsMock.mock.calls[0]
    expect(filename).toMatch(/^pqc-vpn-config-pure-pqc-psk-.*\.zip$/)
  })

  const file = (path: string) => zipState.files.get(path) ?? ''

  it('PSK mode claims no signature and needs only the ML-KEM release', async () => {
    await exportVpnConfigBundle(baseCfg)
    const readme = file('README.md')
    expect(readme).not.toMatch(/Initiator signature|Private keys are not in this bundle/)
    expect(readme).toContain('no signature is made in this mode')
    expect(readme).toContain('Install strongSwan 6.0.0 or later')
  })

  it.each([
    ['ML-DSA', '65', 'strongSwan 6.2.0 or later'],
    ['COMPOSITE', 'mldsa65+ecdsa256', 'strongSwan 6.2.0 or later'],
    ['SLH-DSA', '128', 'a stock 6.2.0 is not expected to load these certificates'],
  ])('certificate mode with %s names the release it needs', async (alg, size, text) => {
    await exportVpnConfigBundle({
      ...baseCfg,
      authMode: 'dual',
      clientAlg: alg,
      clientSize: size,
      serverAlg: alg,
      serverSize: size,
    })
    expect(file('README.md')).toContain(text)
  })

  it('composite README does not point at a token key', async () => {
    const composite = { alg: 'COMPOSITE', size: 'mldsa65+ecdsa256' }
    await exportVpnConfigBundle({
      ...baseCfg,
      authMode: 'dual',
      clientAlg: composite.alg,
      clientSize: composite.size,
      serverAlg: composite.alg,
      serverSize: composite.size,
    })
    expect(file('README.md')).toContain('not in a PKCS#11 token')
    expect(file('README.md')).not.toContain('CKA_ID')
  })

  it('swanctl.conf carries the PPK on the peers that hold one, and the initiator rekey', async () => {
    await exportVpnConfigBundle({
      ...baseCfg,
      ppk: { id: 'ppk-7', initiatorSecret: 'a"b', responderSecret: '', required: true },
      rekey: { ikeSecs: 8, childSecs: 5 },
    })
    const init = file('initiator/swanctl.conf')
    expect(init).toContain('proposals = aes256-sha256-ecp256-ke1_mlkem768')
    expect(init).toContain('ppk_id = "ppk-7"')
    expect(init).toContain('ppk_required = yes')
    expect(init).toContain('secret = "a\\"b"')
    expect(init).toContain('rekey_time = 8s')
    expect(init).toContain('rekey_time = 5s')
    const resp = file('responder/swanctl.conf')
    expect(resp).not.toMatch(/ppk|rekey_time/)
    expect(file('README.md')).toContain('id `ppk-7`, required, held by initiator')
    expect(file('README.md')).toContain('CHILD_SA after 5 s, IKE_SA after 8 s')
  })

  it('writes balanced swanctl braces in both auth modes', async () => {
    for (const authMode of ['psk', 'dual'] as const) {
      await exportVpnConfigBundle({ ...baseCfg, authMode })
      const conf = file('responder/swanctl.conf')
      expect(conf.split('{').length).toBe(conf.split('}').length)
    }
  })
})
