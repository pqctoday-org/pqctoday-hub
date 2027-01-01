import { afterAll, describe, it, expect, vi } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import Papa from 'papaparse'
import {
  complianceFrameworks,
  allComplianceFrameworks,
  mapComplianceRow,
  toIndustryComplianceConfig,
  type RawComplianceRow,
  complianceDB,
  bindingDataPresent,
  conceptIdForFramework,
  mergeFrameworksByLabel,
} from './complianceData'
import { BINDING_STATUSES } from '../utils/bindingSplit'
import { parseAllSectorsReviewed } from './complianceData'
import { COMPLIANCE_CURIOUS_PREFACES } from './complianceCuriousPrefaces'
import { maturityByRefId, maturityRequirements } from './maturityGovernanceData'
import { libraryData } from './libraryData'

// The rules under test compare with the current year, read once when the module loads. A fixed
// date keeps the expectations true in any year.
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-31T12:00:00Z') })
})
afterAll(() => {
  vi.useRealTimers()
})

describe('complianceData', () => {
  it('loads without error', () => {
    expect(complianceFrameworks.length).toBeGreaterThan(0)
  })

  // 2026-07-16 (compliance-maintenance audit): 46/167 active rows had no
  // concept_registry entry at all, so conceptIdForFramework returned
  // undefined and they could never participate in cross-table "equivalent
  // form" xwalk matching (pillarModel.ts's equivalentMatchLabels). Fixed to
  // 167/167 (100%): 41 rows got a new compliance-table registry entry; the
  // other 5 (FIPS-203/204/205, NSM-10, OMB-M-23-02) were already registered
  // under `library` — those got a `compliance:<id>` alias added instead of a
  // duplicate row, same cross-table pattern already used by ISO-19790. A
  // floor below the current 100%, not an exact-match assertion, so a future
  // new row doesn't fail this test just for arriving unregistered — it
  // should trend up, not down.
  it('at least 95% of active compliance rows have a concept_registry entry', () => {
    const withConceptId = complianceFrameworks.filter((f) => conceptIdForFramework(f))
    const pct = withConceptId.length / complianceFrameworks.length
    expect(pct).toBeGreaterThanOrEqual(0.95)
  })

  it('produces expected typescript shape', () => {
    for (const item of complianceFrameworks) {
      expect(typeof item).toBe('object')
      expect(item).not.toBeNull()
    }
  })

  it('has required non-empty fields', () => {
    for (const item of complianceFrameworks) {
      expect(item.id).toBeTruthy()
    }
  })

  it('has unique primary keys or combination keys', () => {
    const ids = complianceFrameworks.map((item) => item.id)
    const validIds = ids.filter((id) => id)
    const uniqueIds = new Set(validIds)
    if (validIds.length > 0) {
      expect(uniqueIds.size).toBe(validIds.length)
    }
  })

  const byId = (id: string) => complianceFrameworks.find((f) => f.id === id)

  it('treats an in-force phased range as active, not a distant deadline', () => {
    // The Malaysia NACSA "2025-2030 (phased)" range straddles the current year and
    // is in force now — the parser must not bucket it by the far endpoint (mid).
    // CNSA 2.0 used to carry this pin as "2025-2033"; its deadline is now the
    // NSA's own dated steps (2027, 2030, 2031), so it is correctly 'imminent'.
    expect(byId('MALAYSIA-NACSA-PQC')?.deadlinePhase).toBe('active')
    expect(byId('CNSA-2')?.deadlinePhase).toBe('imminent')
  })

  it('does not present ANSSI as a dated mandate', () => {
    // ANSSI was asserted here as a second in-force phased range ("2025-2030").
    // Checked against ANSSI's own pages on 2026-09-07: those markers are Phase 2
    // "not earlier than 2025" and Phase 3 "probably not earlier than 2030" —
    // floors on when ANSSI will begin issuing a class of security visa, which is
    // the opposite of a date by which anyone must act. ANSSI states directly that
    // "Les préconisations de l'ANSSI sur la PQC (y compris sur l'hybridation)
    // n'ont pas à ce jour de caractère d'obligation réglementaire." The deadline
    // was cleared; the assertion moved here rather than being deleted, so the
    // reason survives.
    expect(byId('ANSSI')?.deadlinePhase).not.toBe('active')
  })

  it('classifies anticipated/advisory frameworks correctly', () => {
    // FedRAMP signals forthcoming (not current) PQC requirements.
    expect(byId('FEDRAMP')?.pqcRequirement).toBe('expected')
    // OSFI's 11 December 2026 supervisory letter under Guideline B-13 states that
    // OSFI expects federally regulated financial institutions to immediately
    // accelerate PQC migration and align roadmaps with CCCS milestones.
    expect(byId('OSFI-B13-PQC')?.pqcRequirement).toBe('expected')
    // CISA's PQC Initiative is advisory guidance, not a partial mandate.
    expect(byId('cisa-pqc-initiative')?.pqcRequirement).toBe('guidance')
  })

  it('resolves duplicate-label rows deterministically, order-independent', () => {
    // The mechanism: when two rows share a label, the one that REQUIRES PQC wins,
    // whichever order they arrive in — so a real obligation is never silently
    // shadowed by CSV import order.
    //
    // Driven by a FIXTURE, not by live rows. This assertion used to pin whichever
    // real framework happened to claim requires_pqc=yes, and that pin has had to
    // move twice as the data got more accurate: ANSSI on 2026-07-31, then CRYPTREC
    // on 2026-08-09 (its cited standard still lists RSA/ECDSA and the binding body
    // is the Cybersecurity Strategic HQ, so 'guidance' is the honest value).
    //
    // After the second move, NO active duplicate-label pair claims 'yes' — the two
    // that exist are ANSSI/ANSSI-BODY and CRYPTREC/CRYPTREC-BODY, all now
    // guidance/expected. A live-data version of this test would therefore assert
    // only that both merge to false, which is equally true if the merge is broken.
    // The fixture keeps the test about the code; the live values are pinned below
    // as data, where they belong.
    const weak = { label: 'DUP', requiresPQC: false, deadline: 'none', notes: 'weak' }
    const strong = { label: 'DUP', requiresPQC: true, deadline: '2030', notes: 'strong' }

    expect(mergeFrameworksByLabel([weak, strong])['DUP'].requiresPQC).toBe(true)
    expect(mergeFrameworksByLabel([strong, weak])['DUP'].requiresPQC).toBe(true)
    // and the winning row's own deadline/notes travel with it, not the loser's
    expect(mergeFrameworksByLabel([strong, weak])['DUP'].notes).toBe('strong')

    // Same requiresPQC on both: last one wins, matching the prior last-wins behaviour.
    const a = { label: 'SAME', requiresPQC: false, deadline: 'x', notes: 'first' }
    const b = { label: 'SAME', requiresPQC: false, deadline: 'y', notes: 'second' }
    expect(mergeFrameworksByLabel([a, b])['SAME'].notes).toBe('second')
  })

  it('pins the current merged values for the two real duplicate-label pairs', () => {
    // Data pins, deliberately separate from the mechanism test above so that a
    // legitimate data correction cannot quietly hollow out the mechanism check.
    // Both pairs are guidance/expected as of 2026-08-09, so both merge to false.
    expect(complianceDB['ANSSI'].requiresPQC).toBe(false)
    expect(complianceDB['CRYPTREC'].requiresPQC).toBe(false)
  })

  it('has no unexpected duplicate labels in active rows', () => {
    // Known intentional duplicates: body rows + framework rows share a label.
    // Any NEW duplicate needs to be added here with an explanation, not silently swallowed.
    const KNOWN_DUPLICATES = new Set(['ANSSI', 'CRYPTREC'])
    const active = allComplianceFrameworks.filter(
      (f) => f.status !== 'deprecated' && f.status !== 'obsolete'
    )
    const seen = new Map<string, string>()
    const unexpected: string[] = []
    for (const fw of active) {
      if (seen.has(fw.label) && !KNOWN_DUPLICATES.has(fw.label)) {
        unexpected.push(`"${fw.label}" (${seen.get(fw.label)} and ${fw.id})`)
      }
      if (!seen.has(fw.label)) seen.set(fw.label, fw.id)
    }
    expect(unexpected).toEqual([])
  })
})

describe('complianceCuriousPrefaces', () => {
  it('every preface key matches an active CSV row id', () => {
    // Dead keys are unreachable — getComplianceCuriousPreface() returns undefined
    // and the component falls through to a generic fallback with no error.
    // This test catches typos and CSV renames before they ship.
    //
    // EXCEPTION: 'SOX' has no CSV row yet — tracked as a content backlog item.
    // Remove from KNOWN_DEAD once a SOX row is added to the compliance CSV.
    const KNOWN_DEAD = new Set(['SOX'])
    const ids = new Set(complianceFrameworks.map((f) => f.id))
    const dead: string[] = []
    for (const key of Object.keys(COMPLIANCE_CURIOUS_PREFACES)) {
      if (!ids.has(key) && !KNOWN_DEAD.has(key)) {
        dead.push(key)
      }
    }
    expect(dead).toEqual([])
  })

  it('cswp39Tags use only valid Crypto Posture Management pillars', () => {
    // Despite the `cswp39:` prefix these tags are the CPM pillars
    // (cpmMaturityModel.ts `PillarId`), NOT CSWP.39 zones/steps. This guard
    // catches typos or stray values that would render as broken chips.
    const PILLARS = new Set(['inventory', 'governance', 'lifecycle', 'observability', 'assurance'])
    const offenders: string[] = []
    for (const item of complianceFrameworks) {
      for (const tag of item.cswp39Tags ?? []) {
        const pillar = tag.replace('cswp39:', '')
        if (!PILLARS.has(pillar)) offenders.push(`${item.id}: ${tag}`)
      }
    }
    expect(offenders).toEqual([])
  })
})

// 2026-08-07: the v4.27.0 archival sweep (1a18b2830) moved
// pqc_maturity_governance_requirements_05152026.csv into src/data/archive/,
// following the repo-wide "latest dated file wins, archive the older ones"
// convention. maturityGovernanceData is the ONE source that merges every dated
// file instead of picking the newest, so that move didn't retire stale rows — it
// disconnected 1,332 requirements across 188 documents. The loader's glob didn't
// descend into archive/, so the corpus collapsed to 1 document / 50 requirements
// with no build error and no failing test, and every CSWP.39 surface silently
// degraded for 12 days.
//
// These are the guards that would have caught it on the day. Floors, not exact
// counts, so ordinary enrichment growth doesn't churn them — they should trend
// up, never down.
describe('CSWP.39 maturity corpus', () => {
  it('loads the full multi-document corpus, not just one file', () => {
    // Broken state scored 1 and 50 here. Real state (2026-08-07): 189 / 1382.
    expect(maturityByRefId.size).toBeGreaterThan(100)
    expect(maturityRequirements.length).toBeGreaterThan(1000)
  })

  it('keeps compliance rows joined to their extracted requirements', () => {
    // The invariant that actually matters: this fails the moment the corpus
    // disconnects, whatever the file layout or glob pattern happens to be.
    // Drives the "Open CSWP.39 crosswalk" button and the tile req-count badge.
    const joined = complianceFrameworks.filter((fw) =>
      fw.libraryRefs.some((ref) => maturityByRefId.has(ref))
    )
    // Broken state scored 8. Real state (2026-08-07): 118 of 202 active rows.
    expect(joined.length).toBeGreaterThan(100)
  })
})

// The compliance file gets a `binding_status` column (the Timeline's binding_force
// words) once frameworks have been reviewed for whether they bind organisations like
// yours. Until the column exists the loader leaves bindingStatus empty and the Report
// looks as before. This holds whatever the data says: a cell is one of the six words
// or blank, and a word in the file reaches the framework.
describe('compliance binding_status column', () => {
  const dataDir = join(dirname(fileURLToPath(import.meta.url)))
  // Same (date, revision) order the loader uses to pick the wired file.
  const latest = readdirSync(dataDir)
    .filter((f) => /^compliance_\d{8}(?:_r\d+)?\.csv$/.test(f))
    .map((f) => {
      const m = /_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/.exec(f) as RegExpExecArray
      return {
        f,
        t: new Date(Number(m[3]), Number(m[1]) - 1, Number(m[2])).getTime(),
        r: Number(m[4] ?? 0),
      }
    })
    .sort((a, b) => b.t - a.t || b.r - a.r)[0].f
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- a fixed repo file
  const text = readFileSync(join(dataDir, latest), 'utf-8')
  const rows = Papa.parse<Record<string, string>>(text.trim(), {
    header: true,
    skipEmptyLines: true,
  }).data
  const hasColumn = rows.length > 0 && 'binding_status' in rows[0]

  it('holds only the six words or a blank, when the column exists', () => {
    if (!hasColumn) return
    const bad = rows
      .map((r) => ({ id: r.id, cell: (r.binding_status ?? '').trim() }))
      .filter((r) => r.cell !== '' && !(BINDING_STATUSES as readonly string[]).includes(r.cell))
    expect(bad).toEqual([])
  })

  it("reaches the framework: a word in the file is that framework's bindingStatus", () => {
    if (!hasColumn) return
    for (const r of rows.filter((x) => x.status === 'active' && (x.binding_status ?? '').trim())) {
      const fw = complianceFrameworks.find((f) => f.id === r.id)
      expect(fw?.bindingStatus, r.id).toBe(r.binding_status.trim())
    }
  })

  it('reads the all_sectors_reviewed column: yes is reviewed for every sector, no is reviewed as not, blank is not reviewed', () => {
    const hasSectorColumn = rows.length > 0 && 'all_sectors_reviewed' in rows[0]
    for (const r of rows.filter((x) => x.status === 'active')) {
      const fw = complianceFrameworks.find((f) => f.id === r.id)
      const cell = hasSectorColumn ? (r.all_sectors_reviewed ?? '') : ''
      expect(fw?.allSectorsReviewed, r.id).toBe(parseAllSectorsReviewed(cell))
    }
  })

  it('holds only yes, no or a blank in the all_sectors_reviewed column (case and spaces ignored)', () => {
    const bad = rows
      .map((r) => ({ id: r.id, cell: (r.all_sectors_reviewed ?? '').trim().toLowerCase() }))
      .filter((r) => r.cell !== '' && r.cell !== 'yes' && r.cell !== 'no')
    // A "Y", "true", "yess" or "unclear" would silently read as "not reviewed".
    expect(bad).toEqual([])
  })

  it('gives every active "no" at least one sector tag, so the record can still reach its own sector', () => {
    const stranded = rows
      .filter((r) => r.status !== 'deprecated' && r.status !== 'obsolete')
      .filter((r) => (r.all_sectors_reviewed ?? '').trim().toLowerCase() === 'no')
      .filter((r) => (r.industries ?? '').split(';').filter((t) => t.trim()).length === 0)
      .map((r) => r.id)
    // A "no" with no tags covers no sector at all and would vanish for every reader.
    expect(stranded).toEqual([])
  })

  it('maps yes, no and anything else to true, false and not reviewed', () => {
    expect(parseAllSectorsReviewed('yes')).toBe(true)
    expect(parseAllSectorsReviewed(' Yes ')).toBe(true)
    expect(parseAllSectorsReviewed('no')).toBe(false)
    expect(parseAllSectorsReviewed('')).toBeUndefined()
    expect(parseAllSectorsReviewed(undefined)).toBeUndefined()
    expect(parseAllSectorsReviewed('unclear')).toBeUndefined()
  })

  it('reports data as present exactly when some framework carries a status', () => {
    expect(bindingDataPresent()).toBe(
      complianceFrameworks.some((f) => f.bindingStatus !== undefined)
    )
  })

  it('requires a stated basis for every active binding classification', () => {
    const missing = complianceFrameworks
      .filter(
        (framework) =>
          framework.bindingStatus === 'binding' || framework.bindingStatus === 'mandatory_for_scope'
      )
      .filter((framework) => !framework.bindingBasis)
      .map((framework) => framework.id)
    expect(missing).toEqual([])
  })
})

describe('the FIPS 140-3 record links to the CMVP documents', () => {
  const record = complianceFrameworks.find((f) => f.id === 'FIPS-140-3')

  it('cites the standard, the Implementation Guidance, the Management Manual and SP 800-140x', () => {
    expect(record?.libraryRefs).toEqual(
      expect.arrayContaining([
        'FIPS-140-3-STANDARD',
        'NIST-FIPS140-3-IG-PQC',
        'CMVP-MGMT-MANUAL',
        'NIST-SP-800-140',
        'NIST-SP-800-140B',
      ])
    )
  })

  it('still cites the PQC standards it cited before', () => {
    expect(record?.libraryRefs).toEqual(
      expect.arrayContaining(['FIPS 203', 'FIPS 204', 'FIPS 205', 'NIST SP 800-227'])
    )
  })

  it('names only documents that are in the Library', () => {
    const ids = new Set(libraryData.map((d) => d.referenceId))
    const missing = (record?.libraryRefs ?? []).filter((ref) => !ids.has(ref))
    expect(missing).toEqual([])
  })
})

// The loader's row mapper, on small rows, so the column is tested whatever the real file holds.
describe('compliance all_sectors_reviewed through the row mapper', () => {
  const baseRow: RawComplianceRow = {
    id: 'FIXTURE-1',
    label: 'Fixture framework',
    description: '',
    industries: 'Finance & Insurance;Healthcare & Life Sciences;Information Technology',
    countries: 'Global',
    requires_pqc: 'yes',
    deadline: '2030',
    notes: '',
    enforcement_body: '',
    library_refs: '',
    learn_modules: '',
    timeline_refs: '',
    body_type: '',
    website: '',
    trusted_source_id: '',
    peer_reviewed: '',
    vetting_body: '',
    website_url_quality: '',
  }
  const cell = (all_sectors_reviewed: string | undefined) =>
    mapComplianceRow({ ...baseRow, all_sectors_reviewed })

  it('reads yes as reviewed for every sector and no as reviewed as not, whatever the tag count', () => {
    expect(cell('yes')?.allSectorsReviewed).toBe(true)
    expect(cell('no')?.allSectorsReviewed).toBe(false)
    expect(cell('no')?.industries).toHaveLength(3)
  })

  it('reads a blank cell and a missing column as not yet reviewed', () => {
    expect(cell('')?.allSectorsReviewed).toBeUndefined()
    expect(cell('   ')?.allSectorsReviewed).toBeUndefined()
    expect(mapComplianceRow(baseRow)?.allSectorsReviewed).toBeUndefined()
  })

  it('ignores case and surrounding spaces', () => {
    expect(cell(' YES ')?.allSectorsReviewed).toBe(true)
    expect(cell('No')?.allSectorsReviewed).toBe(false)
    expect(cell('\u00a0yes\u00a0')?.allSectorsReviewed).toBe(true)
  })

  it('reads any other word as not yet reviewed, never as yes', () => {
    for (const word of ['y', 'true', '1', 'yess', 'unclear', 'maybe', 'n']) {
      expect(cell(word)?.allSectorsReviewed, word).toBeUndefined()
    }
  })

  it('carries the answer into the assessment wizard configuration', () => {
    expect(toIndustryComplianceConfig(cell('yes')!).allSectorsReviewed).toBe(true)
    expect(toIndustryComplianceConfig(cell('no')!).allSectorsReviewed).toBe(false)
    expect(toIndustryComplianceConfig(cell('')!).allSectorsReviewed).toBeUndefined()
  })
})
