// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { summarizeVpnRun, findRefusal, type ProofLogLine } from './vpnProof'

const L = (role: 'initiator' | 'responder', text: string): ProofLogLine => ({ role, text })

describe('summarizeVpnRun', () => {
  it('reports PPK use per peer from the daemon lines, not from either side alone', () => {
    const s = summarizeVpnRun([
      L('initiator', '11:58:49 00[CFG] WASM: PPK configured, id=ppk-test-1 required=yes'),
      L('responder', '11:58:49 00[CFG] WASM: PPK configured, id=ppk-test-1 required=no'),
      L('initiator', '00[ENC] generating IKE_SA_INIT request 0 [ SA KE No N(USE_PPK) ]'),
      L('responder', '00[ENC] parsed IKE_SA_INIT request 0 [ SA KE No N(USE_PPK) ]'),
      L('initiator', '00[ENC] generating IKE_AUTH request 1 [ IDi AUTH SA N(PPK_ID) ]'),
      L('responder', "00[CFG] using PPK for PPK_ID 'ppk-test-1'"),
    ])
    expect(s.initiator.ppkConfiguredId).toBe('ppk-test-1')
    expect(s.initiator.ppkRequired).toBe(true)
    expect(s.responder.ppkRequired).toBe(false)
    expect(s.initiator.usePpkNotify && s.responder.usePpkNotify).toBe(true)
    expect(s.initiator.ppkIdNotify).toBe(true)
    expect(s.responder.ppkUsedFor).toBe('ppk-test-1')
    // The initiator has not logged "using PPK" in this excerpt: not claimed for it.
    expect(s.initiator.ppkUsedFor).toBeNull()
  })

  it('ignores lines without a peer and the (myself) signing lines', () => {
    const s = summarizeVpnRun([
      { text: "authentication of 'a' with ML_DSA_65 successful" },
      L('initiator', "authentication of 'x' (myself) with ML_DSA_65"),
      L('responder', "authentication of 'x' with ML_DSA_65 successful"),
    ])
    expect(s.initiator.verifiedMethods).toEqual([])
    expect(s.responder.verifiedMethods).toEqual(['ML_DSA_65'])
  })

  it('recognises rekeys of the IKE_SA and the CHILD_SA', () => {
    const s = summarizeVpnRun([
      L(
        'initiator',
        'rekeyed CHILD_SA wasm-child{1} with SPIs c0000001_i c0000001_o with wasm-child{2} with SPIs c0000002_i c0000002_o'
      ),
      L(
        'responder',
        'IKE_SA wasm[2] rekeyed between 192.168.0.2[192.168.0.2]...192.168.0.1[192.168.0.1]'
      ),
      L('responder', 'parsed IKE_FOLLOWUP_KE request 6 [ KE N(ADD_KE) ]'),
    ])
    expect(s.initiator.childSaRekeyed).toBe(true)
    expect(s.responder.childSaRekeyed).toBe(false)
    expect(s.responder.ikeSaRekeyed).toBe('wasm[2]')
    expect(s.responder.ikeRekeyAdditionalKe).toBe(true)
    // The first IKE_SA is wasm[1]; its establishment is not a rekey.
    expect(
      summarizeVpnRun([L('initiator', 'IKE_SA wasm[1] rekeyed between a...b')]).initiator
        .ikeSaRekeyed
    ).toBeNull()
  })
})

describe('findRefusal', () => {
  it('names the real reason for a required-but-missing PPK', () => {
    const r = findRefusal([
      L('responder', "00[CFG] selected peer config 'wasm' unacceptable: PPK policy mismatch"),
      L('initiator', '00[IKE] received AUTHENTICATION_FAILED notify error'),
    ])
    expect(r?.role).toBe('responder')
    expect(r?.line).toContain('PPK policy mismatch')
  })

  it('names a MAC mismatch without claiming which secret differed', () => {
    const r = findRefusal([
      L('responder', "00[IKE] tried 1 shared key for '%any' - '192.168.0.1', but MAC mismatched"),
    ])
    expect(r?.meaning).toMatch(/different PPK values/)
    expect(r?.meaning).toMatch(/a different pre-shared key gives the same message/)
  })

  it('returns null when no refusal line was logged', () => {
    expect(findRefusal([L('initiator', 'IKE_SA wasm[1] established between a...b')])).toBeNull()
  })
})

describe('findRefusal, peer without a PPK', () => {
  it('names the initiator that requires a PPK the responder does not support', () => {
    const r = findRefusal([
      { role: 'initiator', text: '12:38:43 00[CFG] PPK required but peer does not support PPK' },
    ])
    expect(r?.role).toBe('initiator')
    expect(r?.meaning).toMatch(/requires a post-quantum pre-shared key/)
  })
})

describe('IKE_SA rekey ids', () => {
  it('accepts any IKE_SA id other than 1, including 10 to 19', () => {
    for (const id of ['2', '9', '10', '12', '19', '25', '100']) {
      const s = summarizeVpnRun([
        { role: 'initiator', text: `IKE_SA wasm[${id}] rekeyed between a...b` },
      ])
      expect(s.initiator.ikeSaRekeyed).toBe(`wasm[${id}]`)
    }
  })
})
