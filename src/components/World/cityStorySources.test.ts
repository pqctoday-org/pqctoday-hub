// SPDX-License-Identifier: AGPL-3.0-only
// What a story says its source says, held to the wording of that source.
import { describe, expect, it } from 'vitest'
import { WRITTEN_STORIES } from './cityStories'
import { storyRecord } from './cityRecords'
import { STORY_SOURCES, sourcesOfStory } from './cityStorySources'

const step = (id: string, phase: string) =>
  WRITTEN_STORIES.find((s) => s.id === id)?.steps.find((s) => s.phase === phase)?.text ?? ''

/** What protects a story that no post-quantum method fixes, in the words of its fix step. */
const PROTECTION_NAMED: Readonly<Record<string, RegExp>> = {
  software_supplychain: /on a hardened system/,
  instant_payment: /payment controls/,
  retail_checkout: /only approved, unaltered scripts/,
  pharma_trace: /barcode and serial number/,
  private_messaging: /Lockdown Mode/,
  'bank-ai': /passkey/,
  'passport-ai': /photo is taken live in front of a trusted attendant/,
  'server-ai': /[Pp]hishing-resistant sign-in/,
  'telecom-ai': /checks who its customers are/,
  'notary-ai': /tools that look for faces changed by AI/,
  'government-ai': /patches those systems quickly/,
  'hospital-ai': /[Pp]hishing-resistant sign-in/,
  'software-ai': /least access it needs/,
  cab_fleet_control_ai: /second person’s approval/,
  vehicle_update_ai: /signing key in protected hardware/,
  v2x_ai: /sets aside what it is unsure of/,
  robot_fleet_ai: /Hard limits on movement/,
  drone_link_ai: /checks the landing place by other means/,
}

describe('the fix step of every story', () => {
  it('names a protection: a post-quantum method for a quantum break, a control for the others', () => {
    const others = WRITTEN_STORIES.filter((s) => s.kind !== 'quantum').map((s) => s.id)
    expect(Object.keys(PROTECTION_NAMED).sort()).toEqual(others.sort())
    const method =
      /\b(ML-KEM|ML-DSA|SLH-DSA|LMS|XMSS|post-quantum|quantum-resistant|quantum-safe|hybrid signatures)\b/
    for (const s of WRITTEN_STORIES)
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
    expect(fix).toMatch(/The FAA says any plan for the change must include these signatures/)
    // The paper reports 2013 research; it did not find this itself.
    expect(step('airport-q', 'normal')).toMatch(/paper says, citing 2013 research/)
    const [faa, paper] = STORY_SOURCES['airport-q'].sources
    expect(faa.says.normal).toMatch(
      /they already have classical authentication\. .*paper disagrees/
    )
    expect(paper.recordId).toMatch(/Avionics$/)
    expect(paper.says.normal).toMatch(/paper says the broadcasts use no cryptography/)
    expect(paper.says.fix).toMatch(
      /avionics paper says all aircraft communication should be encrypted/
    )
  })

  it('says plainly that Ethereum accounts have no post-quantum protection yet', () => {
    // pq.ethereum.org/faq: Frame transactions are "scheduled for Bogotá", which has no confirmed date.
    expect(step('ethereum_account', 'fix')).toMatch(/^No post-quantum signature protects .* yet\./)
  })
})

describe('the sources of every story', () => {
  const looksLikeAnId = /^(?=.*-)(?=.*\d|.*-.*-)[A-Za-z0-9][\w.-]*$/

  it('say of each step what a document says, that it retells it, or that it is our own', () => {
    const ids = new Set(WRITTEN_STORIES.map((s) => s.id))
    for (const id of Object.keys(STORY_SOURCES)) expect(ids.has(id), id).toBe(true)
    for (const s of WRITTEN_STORIES) {
      const { sources, retells = [] } = sourcesOfStory(s.id)
      const covered = new Set([...retells, ...sources.flatMap((x) => Object.keys(x.says))])
      expect(covered.size, `${s.id} has no step its source covers`).toBeGreaterThan(0)
      for (const phase of covered)
        expect(
          s.steps.some((x) => x.phase === phase),
          `${s.id} ${phase}`
        ).toBe(true)
      for (const x of sources)
        for (const said of Object.values(x.says)) expect(said, s.id).toMatch(/^[A-Z“].{20,}[.”]$/)
    }
  })

  it('are real records, named by title and publisher, with a page to open', () => {
    for (const s of WRITTEN_STORIES) {
      const own = s.recordId ? [s.recordId] : []
      const further = sourcesOfStory(s.id).sources.flatMap((x) => (x.recordId ? [x.recordId] : []))
      expect(new Set([...own, ...further]).size, `${s.id} names a source twice`).toBe(
        own.length + further.length
      )
      for (const ref of [...own, ...further]) {
        const record = storyRecord(ref)
        expect(record.title, `${s.id} ${ref}`).not.toBe(ref)
        expect(record.title, `${s.id} ${ref}`).not.toMatch(looksLikeAnId)
        // A Threats record names its document instead, title and publisher in one line.
        expect(record.publisher ?? record.document?.title, `${s.id} ${ref}`).toBeTruthy()
        expect(record.href, `${s.id} ${ref}`).toMatch(/^\/(library|threats|ai)/)
      }
      if (s.citedSource) expect(s.citedSource.title, s.id).not.toMatch(/^Primary publication$/i)
    }
  })

  it('say so when our Library has not checked a document yet', () => {
    expect(storyRecord('TRAKS-ERTMS-Key-Management-ACSAC-2017').unverified).toBe(true)
    expect(storyRecord('NIST IR 8547').unverified).toBe(false)
  })
})
