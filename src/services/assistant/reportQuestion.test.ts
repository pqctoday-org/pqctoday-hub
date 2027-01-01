// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import { AVAILABLE_INDUSTRIES } from '@/hooks/assessmentData'
import { ALL_JURISDICTIONS } from '@/data/jurisdictionsData'
import { FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'
import {
  algorithmMigrationQuestion,
  assistantIndustry,
  complianceImpactQuestion,
  hndlQuestion,
  priorityIndexQuestion,
  qraActionQuestion,
  recommendedActionsQuestion,
} from '@/components/Report/sections/reportAssistantQuestions'
import { askFromPage, knowledgeReader } from './askFromPage'

/**
 * The Readiness Report's "Ask Assistant" buttons, asked from `/report` for every industry and country the assessment
 * offers: each question is read in the format it was written for, and the answer is about the reader's industry, country,
 * the threat or the planning tool.
 */
const PAGE = '/report'

/** The Assistant's industry records, from the checkout's knowledge file. */
const INDUSTRIES = (
  JSON.parse(readFileSync('public/data/knowledge-core.json', 'utf8')) as {
    records: { id: string; label: string }[]
  }
).records.filter((r) => r.id.startsWith('industry:'))

/** The Assistant's industry record for an assessment industry: the same name, or the longer name that starts with it. */
function industryTag(industry: string): string {
  const name = assistantIndustry(industry)
  const found = INDUSTRIES.find(
    (r) => canonicalThreatIndustry(r.label) === name || r.label.startsWith(`${name} /`)
  )
  expect(found, industry).toBeDefined()
  return String(found?.id)
}

/** A record about the country: its own record, or a compliance rule of that country. */
function isAboutCountry(tag: string | null, code: string): boolean {
  if (!tag) return false
  if (tag === `country:${code.toLowerCase()}`) return true
  const record = knowledgeReader().get(tag) as { d?: { geo?: string[] } } | undefined
  return tag.startsWith('CMP:') && Boolean(record?.d?.geo?.includes(code))
}

describe('the Readiness Report Ask Assistant buttons', () => {
  it.each(AVAILABLE_INDUSTRIES)(
    '%s: candidate algorithm transitions list the industry',
    (industry) => {
      const question = algorithmMigrationQuestion(industry)
      const got = askFromPage(question, PAGE)
      expect(got.pageTag).toBe('TOOL:report')
      expect(got.intent, question).toBe('list')
      expect(got.anchor, question).toBe(industryTag(industry))
    }
  )

  it.each(ALL_JURISDICTIONS.map((j) => [j.name, j.code] as const))(
    '%s: compliance impact asks the deadlines of the country',
    (country, code) => {
      for (const industry of AVAILABLE_INDUSTRIES) {
        const question = complianceImpactQuestion(industry, country)
        const got = askFromPage(question, PAGE)
        expect(got.intent, question).toBe('dates')
        expect(isAboutCountry(got.anchor, code), `${question} -> ${got.anchor}`).toBe(true)
      }
    }
  )

  it.each(AVAILABLE_INDUSTRIES)(
    '%s with no country: compliance impact asks the industry deadlines',
    (industry) => {
      const question = complianceImpactQuestion(industry, '')
      const got = askFromPage(question, PAGE)
      expect(got.intent, question).toBe('dates')
      expect(got.anchor, question).toBe(industryTag(industry))
    }
  )

  it('the HNDL and HNFL windows ask about the threat', () => {
    const got = askFromPage(hndlQuestion(), PAGE)
    expect(got.intent).toBe('risk')
    expect(got.anchor).toBe('GL:harvest-now-decrypt-later')
  })

  it.each(AVAILABLE_INDUSTRIES)('%s: recommended actions ask how to start', (industry) => {
    const question = recommendedActionsQuestion(industry)
    const got = askFromPage(question, PAGE)
    expect(got.intent, question).toBe('planning')
    expect(got.anchor, question).toBe('TOOL:assess')
  })

  it('the priority index opens the Risk Assessment card', () => {
    const got = askFromPage(priorityIndexQuestion(), PAGE)
    expect(got.intent).toBe('name')
    expect(got.anchor).toBe('TOOL:assess')
  })

  it.each(Object.keys(FRAMEWORK_PHASES) as PhaseId[])(
    'a worksheet action of phase %s asks for its roadmap step',
    (phase) => {
      const question = qraActionQuestion(phase)
      const got = askFromPage(question, PAGE)
      expect(got.intent, question).toBe('planning')
      expect(got.anchor, question).toBe('TOOL:assess')
    }
  )
})

describe('the Readiness Report questions', () => {
  it('name the Assistant industry, and fall back when none was chosen', () => {
    expect(algorithmMigrationQuestion('Technology')).toBe(
      'List quantum-safe algorithms for IT Industry / Software.'
    )
    expect(algorithmMigrationQuestion(' ')).toBe('List quantum-safe algorithms.')
    expect(complianceImpactQuestion('Healthcare', 'France')).toBe(
      'Which deadlines apply in France?'
    )
    expect(complianceImpactQuestion('', '')).toBe('What are the PQC deadlines?')
    expect(recommendedActionsQuestion('')).toBe(
      'How should an organisation start its PQC migration?'
    )
    expect(qraActionQuestion('p7')).toBe('What is the supply chain step of a migration roadmap?')
  })
})
