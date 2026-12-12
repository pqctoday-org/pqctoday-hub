// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { askAboutRecord, readerNameLookup } from '@/components/grammar/askAboutRecord'
import { certificateAssistantQuestion } from '@/components/Compliance/certificateAssistantQuestion'
import { certificateTag } from '@/components/Compliance/certRecordLinks'
import type { ComplianceRecord } from '@/components/Compliance/types'
import { leaderAssistantQuestion } from '@/components/Leaders/leadersConstants'
import { libraryAssistantQuestion } from '@/components/Library/redesign/libraryDetailFacts'
import {
  ganttPhaseAssistantQuestion,
  timelineEventAssistantQuestion,
} from '@/components/Timeline/timelineAssistantQuestions'
import { leadersData } from '@/data/leadersData'
import {
  eventLinkKey,
  timelineData,
  timelineEventPageUrl,
  transformToGanttData,
} from '@/data/timelineData'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import {
  hndlQuestion,
  priorityIndexQuestion,
  recommendedActionsQuestion,
} from '@/components/Report/sections/reportAssistantQuestions'
import { revisionHistoryQuestion } from '@/components/ui/revisionAssistantQuestions'
import { complianceFrameworks } from '@/data/complianceData'
import { threatsData } from '@/data/threatsData'
import {
  LANDING_QUESTION,
  frameworkQuestion,
  moduleQuestion,
  threatQuestion,
} from '@/utils/askAssistantQuestions'
import { askFromPage, knowledgeReader } from './askFromPage'

/**
 * Every "Ask Assistant" button, asked the way the site asks it: the button's own question builder, from the page the
 * button is on, through the real engine. Each case states the intent the question was written for and the record the
 * answer must be about (the rule is in `askFromPage.ts`). Record viewers that hold the knowledge reader also pass the
 * question through `askAboutRecord`, which names the record exactly when its title is shared.
 */
const reader = knowledgeReader()
const exactly = (question: string, title: string, tag: string) =>
  askAboutRecord(question, [title], tag, readerNameLookup(reader))
const record = (tag: string) => {
  const rec = reader.get(tag)
  expect(rec?.status, tag).toBe('active')
  return rec!
}

describe('Library details view', () => {
  it.each([
    ['LIB:3GPP TS 33.501 Rel-19', 'name'], // Standard
    ['LIB:FDA-Drug-Supply-Chain-Security-Act-DSCSA', 'name'], // Regulation
    ['LIB:Microsoft-KB5099536', 'name'], // Reference
    ['LIB:BSI TR-02102-1', 'name'], // Compliance Framework whose title is shared: asked by its reference
    ['LIB:A-Standard-for-the-Transmission-of-IP-Datagrams-over-Etherne', 'source_document'], // RFC
    ['LIB:draft-fregly-research-agenda-for-pqc-dnssec-02', 'source_document'], // Internet-Draft
  ])('%s', (tag, intent) => {
    const rec = record(tag)
    const title = String(rec.label)
    const question = exactly(
      libraryAssistantQuestion({
        documentTitle: title,
        documentType: String(rec.fields?.document_type),
      }),
      title,
      tag
    )
    const got = askFromPage(question, `/library?open=${tag}`)
    expect(got.pageTag).toBe(tag)
    expect([got.intent, got.anchor], question).toEqual([intent, tag])
  })
})

describe('Leaders', () => {
  it.each(['jerome-notin', 'andrei-gurtov', 'martin-albrecht-king-s-college-london'])(
    '%s',
    (id) => {
      const leader = leadersData.find((l) => l.leaderId === id)
      expect(leader, id).toBeDefined()
      const tag = `LDR:${id}`
      record(tag)
      const question = exactly(leaderAssistantQuestion(leader!), leader!.name, tag)
      const got = askFromPage(question, `/leaders?open=${tag}`)
      expect(got.pageTag).toBe(tag)
      expect([got.intent, got.anchor], question).toEqual(['people', tag])
    }
  )
})

const gantt = transformToGanttData(timelineData)
describe('Timeline event viewer and Gantt rows', () => {
  it.each(['Australia', 'International', 'Canada'])('%s: first row and its event', (country) => {
    const row = gantt.find((c) => c.country.countryName === country)?.phases[0]
    expect(row, country).toBeDefined()
    const event = row!.events[0]
    const key = eventLinkKey(event)
    const tag = `TL:${key}`
    record(tag)
    const page = timelineEventPageUrl(country, key)
    for (const question of [
      ganttPhaseAssistantQuestion(row!),
      exactly(timelineEventAssistantQuestion(event), event.title, tag),
    ]) {
      const got = askFromPage(question, page)
      expect([got.intent, got.anchor], question).toEqual(['name', tag])
    }
  })
})

const certificates = JSON.parse(
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- a fixed file of this checkout
  readFileSync(join(process.cwd(), 'public/data/compliance-data.json'), 'utf8')
) as ComplianceRecord[]
describe('Certificate viewer', () => {
  const held = (r: ComplianceRecord) => reader.get(certificateTag(r))?.status === 'active'
  it.each(['ACVP', 'FIPS 140-3', 'Common Criteria'])(
    'a %s certificate the knowledge model holds is asked by its name',
    (type) => {
      const cert = certificates.find((r) => r.type === type && held(r))
      expect(cert, type).toBeDefined()
      const tag = certificateTag(cert!)
      const question = certificateAssistantQuestion(cert!, true)
      const got = askFromPage(question, `/compliance?cert=${encodeURIComponent(cert!.id)}`)
      expect([got.intent, got.anchor], question).toEqual(['name', tag])
    }
  )
  it.each(['ESV', 'EUCC'])(
    'a %s certificate the model does not hold is asked about its vendor',
    (type) => {
      const cert =
        certificates.find(
          (r) => r.type === type && !held(r) && r.vendor === 'SAMSUNG ELECTRONICS CO. LTD'
        ) ?? certificates.find((r) => r.type === type && !held(r) && reader.lookup(r.vendor).found)
      expect(cert, type).toBeDefined()
      const question = certificateAssistantQuestion(cert!, false)
      expect(question).toBe(`Who is ${cert!.vendor.trim()}?`)
      const got = askFromPage(question, `/compliance?cert=${encodeURIComponent(cert!.id)}`)
      expect(got.intent, question).toBe('people')
      expect(got.anchor && reader.get(got.anchor)?.family, question).toBe('vendor')
    }
  )
})

describe('Learn, Migrate, Compliance, Threats and landing buttons', () => {
  const held = (tag: string) => reader.get(tag)?.status === 'active'
  it('the landing button asks for the concept', () => {
    const got = askFromPage(LANDING_QUESTION, '/')
    expect([got.intent, got.anchor]).toEqual(['concept', 'GL:post-quantum-cryptography'])
  })
  it.each(['PQC 101', 'Hybrid Cryptography'])('Learn module %s', (title) => {
    const entry = Object.entries(MODULE_CATALOG).find(([, m]) => m.title.startsWith(title))
    expect(entry, title).toBeDefined()
    const tag = reader.core.records.find(
      (r) => r.type === 'module' && r.link === `/learn/${entry![0]}`
    )?.id
    const question = moduleQuestion(entry![1].title)
    const got = askFromPage(question, '/learn')
    expect([got.intent, got.anchor], question).toEqual(['learning', tag])
  })
  it.each(
    threatsData
      .filter((t) => held(`THR:${t.threatId}`))
      .slice(0, 3)
      .map((t) => t.threatId)
  )('threat %s', (id) => {
    const got = askFromPage(threatQuestion(id), `/threats?open=THR:${id}`)
    expect([got.intent, got.anchor]).toEqual(['name', `THR:${id}`])
  })
  it.each(['EU-CRA'])('framework %s', (id) => {
    const f = complianceFrameworks.find((x) => x.id === id)
    expect(f, id).toBeDefined()
    const question = frameworkQuestion(f!.label)
    const got = askFromPage(question, `/compliance?open=CMP:${id}`)
    expect(got.anchor, question).toBe(`CMP:${id}`)
  })
})

describe('Readiness Report and revision buttons', () => {
  it('the HNDL windows ask about the threat', () => {
    const got = askFromPage(hndlQuestion(), '/report')
    expect([got.intent, got.anchor]).toEqual(['risk', 'GL:harvest-now-decrypt-later'])
  })
  it('the priority index opens the Risk Assessment card', () => {
    const got = askFromPage(priorityIndexQuestion(), '/report')
    expect([got.intent, got.anchor]).toEqual(['name', 'TOOL:assess'])
  })
  it('recommended actions ask how to start', () => {
    const got = askFromPage(recommendedActionsQuestion('Healthcare'), '/report')
    expect([got.intent, got.anchor]).toEqual(['planning', 'TOOL:assess'])
  })
  it('a framework revision history asks about the framework', () => {
    const question = revisionHistoryQuestion(
      'compliance',
      'EU-CRA',
      String(record('CMP:EU-CRA').label)
    )
    const got = askFromPage(question, '/compliance?framework=EU-CRA')
    expect([got.intent, got.anchor], question).toEqual(['rules', 'CMP:EU-CRA'])
  })
})

describe('AI and Quantum details views', () => {
  it.each([
    ['LIB:AI-0001', '/ai?id=AI%3AAI-0001'],
    ['LIB:AI-0002', '/ai?id=AI%3AAI-0002'],
    ['LIB:QT-0001', '/quantum?id=QT%3AQT-0001'],
    ['LIB:ETSI-GS-QKD-002', '/quantum?id=QT%3AETSI-GS-QKD-002'],
    // Colliding title disambiguated via askAboutRecord
    ['LIB:Singapore-NQSN-Plus', '/quantum?id=QT%3ASingapore-NQSN-Plus'],
  ])('%s from %s', (tag, page) => {
    const rec = record(tag)
    const title = String(rec.label)
    const question = exactly(title, title, tag)
    const got = askFromPage(question, page)
    expect(got.pageTag).toBe(tag)
    expect([got.intent, got.anchor], question).toEqual(['name', tag])
  })
})
