// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cpeByProduct } from '@/data/cpeXrefData'
import { askFromPage, knowledgeReader } from '@/services/assistant/askFromPage'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import { QUANTUM_DOCUMENTS } from '@/data/quantumReferencesData'
import { softwareData } from '@/data/migrateData'
import { complianceFrameworks } from '@/data/complianceData'
import { vendors } from '@/data/vendorData'
import { threatsData } from '@/data/threatsData'
import { timelineData } from '@/data/timelineData'
import { migrationServices } from '@/data/migrateServicesData'
import {
  LANDING_QUESTION,
  cveQuestion,
  deadlineQuestion,
  frameworkQuestion,
  moduleQuestion,
  productQuestion,
  serviceQuestion,
  threatQuestion,
  vendorQuestion,
} from './askAssistantQuestions'

interface Case {
  question: string
  page: string
  /** True when the answer is about the record the button sits on. */
  right: (anchor: string) => boolean
}

const is = (tag: string) => (anchor: string) => anchor === tag

/** Share of the cases anchored on the right record, and the intents the questions were read as. */
function score(cases: Case[]) {
  const intents = new Set<string>()
  let ok = 0
  for (const c of cases) {
    const asked = askFromPage(c.question, c.page)
    intents.add(asked.intent)
    if (asked.anchor && c.right(asked.anchor)) ok += 1
  }
  return { n: cases.length, share: ok / cases.length, intents }
}

const held = (tag: string) => Boolean(knowledgeReader().get(tag))

const modules = (): Case[] =>
  Object.entries(MODULE_CATALOG).flatMap(([id, m]) => {
    const tag = knowledgeReader().core.records.find(
      (r) => r.type === 'module' && r.link === `/learn/${id}`
    )?.id
    return tag ? [{ question: moduleQuestion(m.title), page: '/learn', right: is(tag) }] : []
  })

const referencePage = (page: 'ai' | 'quantum'): Case[] => {
  const prefix = page === 'ai' ? 'AI' : 'QT'
  const docs = page === 'ai' ? AI_DOCUMENTS : QUANTUM_DOCUMENTS
  return docs.map((d) => ({
    question: d.title,
    page: `/${page}?id=${prefix}:${d.referenceId}`,
    right: (a) => a === `LIB:${d.referenceId}` || a === `${prefix}:${d.referenceId}`,
  }))
}

const products = (): Case[] =>
  softwareData
    .filter((p) => held(`PRD:${p.productId}`))
    .map((p) => ({
      question: productQuestion(p.softwareName),
      page: `/migrate?open=PRD:${p.productId}`,
      right: is(`PRD:${p.productId}`),
    }))

const vendorCases = (): Case[] =>
  vendors
    .filter((v) => held(v.vendorId))
    .map((v) => ({
      question: vendorQuestion(v.vendorDisplayName || v.vendorName),
      page: `/migrate?open=${v.vendorId}`,
      right: is(v.vendorId),
    }))

const frameworks = (): Case[] =>
  complianceFrameworks.map((f) => ({
    question: frameworkQuestion(f.label),
    page: `/compliance?open=CMP:${f.id}`,
    right: is(`CMP:${f.id}`),
  }))

const threats = (): Case[] =>
  threatsData
    .filter((t) => held(`THR:${t.threatId}`))
    .map((t) => ({
      question: threatQuestion(t.threatId),
      page: `/threats?open=THR:${t.threatId}`,
      right: is(`THR:${t.threatId}`),
    }))

const deadlines = (): Case[] => {
  const titles = new Set<string>()
  for (const country of timelineData)
    for (const body of country.bodies)
      for (const e of body.events)
        if (e.phase === 'Regulation' || e.phase === 'Deadline') titles.add(e.title)
  return [...titles].map((title) => ({
    question: deadlineQuestion(title),
    page: '/learn/compliance-strategy',
    right: (a) => a.startsWith('TL:') && knowledgeReader().get(a)?.label === title,
  }))
}

const services = (): Case[] =>
  migrationServices.map((s) => ({
    question: serviceQuestion(s.company),
    page: '/migrate?tab=services',
    // The company's own record, under its full or short name ("Nokia Corporation", "CGI Federal Inc.").
    right: (a) => {
      const label = (knowledgeReader().get(a)?.label ?? '').toLowerCase()
      return a === s.vendorId || label.includes(s.company.toLowerCase().split(' ')[0])
    },
  }))

/** Every catalogue product with a vulnerability in the snapshot, asked with its first one. */
const vulnerabilities = (): Case[] => {
  const snapshot = JSON.parse(readFileSync('public/data/cve-snapshot.json', 'utf8')) as {
    byCpe: Record<string, { cveId: string }[]>
  }
  return softwareData
    .filter((p) => held(`PRD:${p.productId}`))
    .flatMap((p) => {
      const uri = cpeByProduct.get(p.productId)?.cpeUri
      const first = uri ? snapshot.byCpe[uri]?.[0] : undefined
      return first
        ? [
            {
              question: cveQuestion(p.softwareName, first.cveId),
              page: '/business/tools/crypto-vulnerability-watch',
              right: is(`PRD:${p.productId}`),
            },
          ]
        : []
    })
}

describe('Ask Assistant questions', () => {
  // [button, cases, intent every question is read as, lowest share anchored on the right record]
  it.each([
    ['Learn module', modules, 'learning', 0.98],
    ['AI document (its name)', () => referencePage('ai'), 'name', 0.95],
    ['Quantum document (its name)', () => referencePage('quantum'), 'name', 0.95],
    ['product', products, null, 0.97],
    ['vendor', vendorCases, 'products', 0.97],
    ['framework', frameworks, null, 0.94],
    ['threat', threats, 'name', 0.98],
    ['deadline', deadlines, 'fact', 0.95],
    ['vulnerability (its product)', vulnerabilities, 'products', 0.97],
    // Services are not records of their own, and few companies are, so many answers are about a
    // related record or none. The old question (company and service name) was right for 3 of 17.
    ['migration service', services, 'people', 0.55],
  ] as const)(
    '%s: is read as intended and is about the right record',
    (_, cases, intent, floor) => {
      const result = score(cases())
      expect(result.n).toBeGreaterThan(0)
      if (intent) expect([...result.intents]).toEqual([intent])
      expect(result.share).toBeGreaterThanOrEqual(floor)
    }
  )

  it('the landing button asks for the concept', () => {
    const asked = askFromPage(LANDING_QUESTION, '/')
    expect(asked.intent).toBe('concept')
    expect(asked.anchor).toBe('GL:post-quantum-cryptography')
  })
})
