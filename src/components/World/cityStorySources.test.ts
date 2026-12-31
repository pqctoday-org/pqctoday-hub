// SPDX-License-Identifier: AGPL-3.0-only
// What a story says its source says, held to the wording of that source.
import { describe, expect, it } from 'vitest'
import { CITY_STORIES, storyById } from './cityStories'

const step = (id: string, phase: string) =>
  storyById(id)?.steps.find((s) => s.phase === phase)?.text ?? ''

/** What protects a story that no post-quantum method fixes, in the words of its fix step. */
const PROTECTION_NAMED: Readonly<Record<string, RegExp>> = {
  software_supplychain: /build platform is hardened/,
  instant_payment: /payment controls/,
  retail_checkout: /authorized, unaltered scripts/,
  pharma_trace: /barcode and serial number/,
  private_messaging: /Lockdown Mode/,
  'bank-ai': /phishing-resistant passkeys/,
  'passport-ai': /photo is taken live in front of a trusted attendant/,
  'server-ai': /phishing-resistant sign-in/,
  'telecom-ai': /checks who its customers are/,
  'notary-ai': /tools that detect AI-altered faces/,
  'government-ai': /patches those systems/,
  'hospital-ai': /phishing-resistant sign-in/,
  'software-ai': /least access it needs/,
  cab_fleet_control_ai: /second person’s approval/,
  vehicle_update_ai: /own key in protected hardware/,
  v2x_ai: /sets aside what it is unsure of/,
  robot_fleet_ai: /Hard limits on movement/,
  drone_link_ai: /checks the landing place by other means/,
}

describe('the fix step of every story', () => {
  it('names a protection: a post-quantum method for a quantum break, a control for the others', () => {
    const others = CITY_STORIES.filter((s) => s.kind !== 'quantum').map((s) => s.id)
    expect(Object.keys(PROTECTION_NAMED).sort()).toEqual(others.sort())
    const method =
      /\b(ML-KEM|ML-DSA|SLH-DSA|LMS|XMSS|post-quantum|quantum-resistant|quantum-safe|hybrid signatures)\b/
    for (const s of CITY_STORIES)
      expect(step(s.id, 'fix'), s.id).toMatch(
        s.kind === 'quantum' ? method : PROTECTION_NAMED[s.id]
      )
  })

  it('names the check that could have caught the payments sent from inside the bank', () => {
    // "Bangladesh Bank Cyber Heist: Incident Analysis", section 3.3: "in 2019, SWIFT Payment Controls
    // feature was launched that performs real time validation of payment messages according to the
    // policy set by the customer"; it "can identify uncharacteristic payments".
    const fix = step('instant_payment', 'fix')
    expect(fix).toMatch(/checked, as it is sent, against rules the bank has set/)
    expect(fix).toMatch(/launched such a check in 2019/)
  })
})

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
