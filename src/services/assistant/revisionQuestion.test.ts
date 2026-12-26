// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import {
  revisionAssistantQuestion,
  revisionHistoryQuestion,
} from '@/components/ui/revisionAssistantQuestions'
import { askFromPage, knowledgeReader } from './askFromPage'

/**
 * The revision views' "Ask Assistant" buttons. The Assistant does not hold the revision log, so each button asks about the
 * record the history is of, from the page the button is on, and the answer is about that record.
 */
/** Each lesson's own record (`LM-<n>`), by its address: a learning path can share the address, so it is not looked up there. */
const LESSON_TAG = new Map(
  (
    JSON.parse(readFileSync('public/data/knowledge-core.json', 'utf8')) as {
      records: { id: string; link?: string }[]
    }
  ).records
    .filter((r) => /^LM-\d+$/.test(r.id) && r.link?.startsWith('/learn/'))
    .map((r) => [String(r.link).slice('/learn/'.length), r.id])
)
const LESSONS = Object.entries(MODULE_CATALOG).filter(([id]) => LESSON_TAG.has(id))

describe('the revision history drilldown of one record', () => {
  it.each(LESSONS.map(([id, mod]) => [id, mod.title] as const))(
    'lesson %s: asked from the lesson, the answer is the lesson',
    (id, title) => {
      const question = revisionHistoryQuestion('module', id, `${title} · ${id}`)
      const got = askFromPage(question, `/learn/${id}`)
      expect(got.intent, question).toBe('learning')
      expect(got.anchor, question).toBe(LESSON_TAG.get(id))
    }
  )

  const CASES: [domain: string, tag: string, page: string, intent: string][] = [
    ['compliance', 'CMP:EU-CRA', '/compliance?framework=EU-CRA', 'rules'],
    ['compliance', 'CMP:ASD-ISM', '/compliance?framework=ASD-ISM', 'rules'],
    ['compliance', 'CMP:ACPR', '/compliance?framework=ACPR', 'rules'],
    ['migrate', 'PRD:aws-certificate-manager', '', 'name'],
    ['migrate', 'PRD:fortinet-fortigate-fortios', '', 'name'],
    ['timeline', 'TL:united-states-white-house-pqc-report-to-congress', '', 'name'],
  ]
  it.each(CASES)(
    '%s %s: asked from its page, the answer is the record',
    (domain, tag, page, intent) => {
      const record = knowledgeReader().get(tag)
      expect(record, tag).toBeDefined()
      const id = tag.slice(tag.indexOf(':') + 1)
      const question = revisionHistoryQuestion(domain, id, String(record?.label))
      const got = askFromPage(question, page || String(record?.link))
      expect(got.intent, question).toBe(intent)
      expect(got.anchor, question).toBe(tag)
    }
  )
})

describe('one revision of the revision log', () => {
  const labels = new Map<string, string>([
    ...WORKSHOP_TOOLS.map((t) => [t.pt_id, t.name] as [string, string]),
    ...Object.entries(MODULE_CATALOG).map(([id, m]) => [id, m.title] as [string, string]),
  ])
  const labelOf = (id: string) => labels.get(id)

  it.each(WORKSHOP_TOOLS.map((t) => [t.pt_id, t.name] as const))(
    'a revision of tool %s asks where to try it',
    (id, name) => {
      const question = revisionAssistantQuestion({ domain: 'tool', record_ids: [id] }, labelOf)
      expect(question).toBe(`Where can I try ${name}?`)
      const got = askFromPage(String(question), '/revisions')
      expect(got.pageTag).toBe('PAGE:revisions')
      expect(got.intent, String(question)).toBe('technical_tool')
      expect(got.anchor, String(question)).toMatch(/^TOOL:/)
    }
  )

  it.each(['pqc-101', 'tls-basics', 'hybrid-crypto', 'quantum-threats'])(
    'a revision of lesson %s asks where to learn about it',
    (id) => {
      const question = revisionAssistantQuestion({ domain: 'module', record_ids: [id] }, labelOf)
      const got = askFromPage(String(question), '/revisions')
      expect(got.intent, String(question)).toBe('learning')
      expect(got.anchor, String(question)).toBe(LESSON_TAG.get(id))
    }
  )

  it('asks nothing when the revision has no single lesson or tool', () => {
    expect(revisionAssistantQuestion({ domain: 'module', record_ids: [] }, labelOf)).toBeNull()
    expect(
      revisionAssistantQuestion({ domain: 'module', record_ids: ['a', 'b'] }, labelOf)
    ).toBeNull()
    expect(
      revisionAssistantQuestion({ domain: 'library', record_ids: ['FIPS 203'] }, labelOf)
    ).toBeNull()
    expect(
      revisionAssistantQuestion({ domain: 'module', record_ids: ['no-such'] }, labelOf)
    ).toBeNull()
  })

  it('strips the module id from a lesson label and keeps other names whole', () => {
    expect(revisionHistoryQuestion('module', 'pqc-101', 'PQC 101 · pqc-101')).toBe(
      'Where can I learn about PQC 101?'
    )
    expect(revisionHistoryQuestion('compliance', 'BSI', 'BSI')).toBe('What does BSI require?')
    expect(revisionHistoryQuestion('migrate', 'x', ' OpenSSL ')).toBe('OpenSSL')
  })
})
