// SPDX-License-Identifier: AGPL-3.0-only
// What a story says its source says, held to the wording of that source.
import { describe, expect, it } from 'vitest'
import { storyById } from './cityStories'

const step = (id: string, phase: string) =>
  storyById(id)?.steps.find((s) => s.phase === phase)?.text ?? ''

describe('what a story says its source says', () => {
  it('names all the post-quantum signatures ETSI lists for time stamps, and no other', () => {
    // ETSI TS 119 312, clause A.9, Table A.8: a service that issues time stamps "should support
    // SLH-DSA, XMSS or LMS (PQC)". The same in V2.1.1 (June 2026) and V2.2.1 (December 2026).
    const fix = step('backdated_timestamp', 'fix')
    for (const name of ['SLH-DSA', 'XMSS', 'LMS']) expect(fix).toContain(name)
    expect(fix).not.toMatch(/ML-DSA|two of them/)
  })

  it('names the protection in the airport story, then who says what about today', () => {
    // FAA RFI 697DCK-26-RFI-PQC, "Automatic Dependent Surveillance-Broadcast": a transition plan
    // "must include a strategy for migrating the digital signature mechanism"; "its identity and
    // integrity are protected using classical authentication schemes". The avionics paper, section 1:
    // "ADS-B … employs no cryptography"; "all aircraft communication should be encrypted or signed".
    const fix = step('airport-q', 'fix')
    expect(fix.split('. ')[0]).toMatch(/signed with a post-quantum signature/)
    expect(fix).toMatch(/The FAA says .* and the avionics paper says/)
    expect(fix).toMatch(
      /the FAA writes that classical authentication .*paper finds no cryptography/
    )
  })

  it('says plainly that Ethereum accounts have no post-quantum protection yet', () => {
    // ethereum.org, quantum resistance page: EIP-8141 is planned; "there is nothing you need to do".
    expect(step('ethereum_account', 'fix')).toMatch(/^No post-quantum signature protects .* yet\./)
  })
})
