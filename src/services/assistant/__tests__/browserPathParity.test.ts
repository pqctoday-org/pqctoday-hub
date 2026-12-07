// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { PersonaId } from '@/data/personaIds'
import { loadKnowledgeReader } from '@/services/knowledge/knowledgeReader'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { answer, forgetAssistant } from '../adapter'
import { buildEngineInput, isOmittedFromAssistant } from '../buildEngine'
import { answerOnThisThread, directValueFits, forgetThisThread } from '../engineHost'
import { resolveFollowUp } from '../followUp'
import { pageTagFor } from '../pageTag'
import { stubKnowledgeFetch } from '../testSupport'

const NICE_WORK_ROLES = [
  'control-assessor',
  'executive-leader',
  'iam-specialist',
  'is-security-manager',
  'network-security-specialist',
  'ot-security-engineer',
  'policy-planner',
  'rd-specialist',
  'risk-manager',
  'security-architect',
  'security-developer',
  'software-security-assessor',
  'supply-chain-risk-manager',
  'system-administrator',
  'systems-security-analyst',
  'validation-engineer',
] as const

/**
 * Gate 1 (Hub 4.230 Wave 3 / 4.232 Track 1B): Browser-path parity & end-to-end regression suite.
 * Exercises buildEngineInput() + engineHost.ts + adapter.ts + followUp.ts over the built
 * knowledge-core.json and knowledge-text.json files so browser-path wiring never drifts
 * from the Python/TS engine.
 */
describe('Hub 4.230/4.232 Gate 1: browser-path parity', () => {
  const core = JSON.parse(
    readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
  ) as KnowledgeCore

  beforeAll(() => {
    forgetAssistant()
    forgetThisThread()
    stubKnowledgeFetch()
  })

  afterAll(() => {
    forgetAssistant()
    forgetThisThread()
    vi.unstubAllGlobals()
  })

  it('passes all 5 dimensions (industry, place, nice, role, prof) through buildEngineInput() with exact record coverage', () => {
    const { catalogue } = buildEngineInput(core, {
      schema: 'knowledge-text/1',
      defaults: {},
      entries: {},
    })
    const kept = core.records.filter((r) => !isOmittedFromAssistant(r))
    const countCore = (key: 'ind' | 'geo' | 'role' | 'nice' | 'prof') =>
      kept.filter((r) => {
        const v = r.d?.[key]
        return Array.isArray(v) ? v.length > 0 : Boolean(v)
      }).length

    const allDims = Object.values(catalogue.dims)
    const countCat = (key: 'industry' | 'place' | 'role' | 'nice' | 'prof') =>
      allDims.filter((d) => (d[key]?.length ?? 0) > 0).length

    expect(countCat('industry')).toBeGreaterThan(0)
    expect(countCat('place')).toBeGreaterThan(0)
    expect(countCat('role')).toBeGreaterThan(0)
    expect(countCat('nice')).toBeGreaterThan(0)
    expect(countCat('prof')).toBeGreaterThan(0)

    expect(countCat('industry')).toBe(countCore('ind'))
    expect(countCat('place')).toBe(countCore('geo'))
    expect(countCat('role')).toBe(countCore('role'))
    expect(countCat('nice')).toBe(countCore('nice'))
    expect(countCat('prof')).toBe(countCore('prof'))
  })

  it('exposes all 16 NICE work-role paths in catalogue.rolePaths and accepts each in engineHost without error', async () => {
    const { catalogue } = buildEngineInput(core, {
      schema: 'knowledge-text/1',
      defaults: {},
      entries: {},
    })

    const rolePaths = catalogue.rolePaths ?? {}
    for (const role of NICE_WORK_ROLES) {
      expect(rolePaths[role], `rolePaths should include ${role}`).toBeDefined()
      expect(rolePaths[role]?.first.length ?? 0).toBeGreaterThan(0)
    }

    for (const role of NICE_WORK_ROLES) {
      const res = await answerOnThisThread('Where should I start learning PQC?', {
        persona: role as PersonaId,
      })
      expect(res.state, `NICE role ${role} should answer`).not.toBe('data-not-loaded')
      if (res.state === 'data-not-loaded') continue
      expect(res.persona).toBe(role)
      expect(res.groups.length).toBeGreaterThan(0)
    }
  })

  it('resolves active PAGE:* records and routes through pageTagFor and engineHost.ts', async () => {
    const reader = await loadKnowledgeReader()
    const activePages = core.records.filter(
      (r) =>
        r.id.startsWith('PAGE:') &&
        (r.status ?? 'active') === 'active' &&
        r.active !== false &&
        !isOmittedFromAssistant(r)
    )
    expect(activePages.length).toBeGreaterThan(10)

    for (const pageRec of activePages) {
      expect(pageTagFor(pageRec.id, reader)).toBe(pageRec.id)
      expect(pageTagFor(pageRec.link, reader)).toBe(pageRec.id)
    }

    // Known record query resolves to the record; unknown query, hash, and trailing slash fall back to PAGE:*
    expect(pageTagFor('/compliance?framework=CNSA-2#summary', reader)).toBe('CMP:CNSA-2')
    expect(pageTagFor('/compliance?tab=overview#summary', reader)).toBe('PAGE:compliance')
    expect(pageTagFor('/algorithms/', reader)).toBe('PAGE:algorithms')

    const samplePages = [
      { tag: 'PAGE:compliance', route: '/compliance', question: 'What are the EU PQC deadlines?' },
      { tag: 'PAGE:algorithms', route: '/algorithms', question: 'What is ML-KEM?' },
      {
        tag: 'PAGE:business-tools',
        route: '/business/tools',
        question: 'How do I build a PQC risk register?',
      },
      {
        tag: 'PAGE:playground',
        route: '/playground',
        question: 'How does ML-KEM key generation work?',
      },
      { tag: 'PAGE:timeline', route: '/timeline', question: 'When is the CNSA 2.0 deadline?' },
      {
        tag: 'PAGE:migrate',
        route: '/migrate',
        question: 'How should a bank start its PQC migration?',
      },
      { tag: 'PAGE:threats', route: '/threats', question: 'What is harvest now decrypt later?' },
    ]
    for (const { tag, route, question } of samplePages) {
      const byRoute = await answerOnThisThread(question, { page: route })
      const byTag = await answerOnThisThread(question, { page: tag })
      expect(byRoute.state).not.toBe('data-not-loaded')
      expect(byTag.state).not.toBe('data-not-loaded')
      if (byRoute.state !== 'data-not-loaded') {
        expect(byRoute.groups.length).toBeGreaterThan(0)
      }
      expect(JSON.stringify(byRoute)).toBe(JSON.stringify(byTag))
    }
  })

  it('enforces directValueFits guard on yes/no and non-yes/no questions', () => {
    // Yes/no questions: allow bare yes/no/true/false, block raw requires_pqc enum values
    expect(directValueFits('Is PQC mandatory under CNSA 2.0?', 'yes', 'requires_pqc')).toBe(true)
    expect(directValueFits('Does DORA require PQC?', 'no', 'requires_pqc')).toBe(true)
    expect(directValueFits('Is ML-KEM standardized?', 'true', null)).toBe(true)
    expect(directValueFits('Is PQC mandatory under DORA?', 'expected', 'requires_pqc')).toBe(false)
    expect(directValueFits('Is PQC mandatory under DORA?', 'guidance', 'requires_pqc')).toBe(false)
    expect(directValueFits('Must banks migrate by 2030?', 'recommended', 'requires_pqc')).toBe(
      false
    )

    // Non-yes/no questions: block bare yes/no/true/false and requires_pqc, allow concrete facts
    expect(directValueFits('What does CNSA 2.0 require?', 'yes', null)).toBe(false)
    expect(directValueFits('What does CNSA 2.0 require?', 'no', null)).toBe(false)
    expect(directValueFits('What does CNSA 2.0 require?', 'yes', 'requires_pqc')).toBe(false)
    expect(directValueFits('When is the CNSA 2.0 deadline?', '2031', 'deadline')).toBe(true)
    expect(directValueFits('What standard defines ML-KEM?', 'FIPS 203', 'standard')).toBe(true)

    // Always block empty, whitespace-only, or truncated values
    expect(directValueFits('When is the CNSA 2.0 deadline?', '', 'deadline')).toBe(false)
    expect(directValueFits('When is the CNSA 2.0 deadline?', '   ', 'deadline')).toBe(false)
    expect(
      directValueFits('What is ML-KEM?', 'Module-Lattice-Based Key-Encapsulation…', null)
    ).toBe(false)
  })

  it('runs multi-turn resolveFollowUp + real answer() end-to-end carryover and standalone reset', async () => {
    // Turn 1: initial standalone question
    const t1 = await answer('What are the EU PQC deadlines?', { persona: 'architect' })
    expect(t1.state).not.toBe('data-not-loaded')
    expect(t1.state).not.toBe('not-held')
    if (t1.state === 'data-not-loaded') return
    expect(t1.groups.length).toBeGreaterThan(0)

    // Turn 2: elliptical industry follow-up carries Turn 1 subject
    const f2 = resolveFollowUp('and for banks?', {
      question: t1.question,
      state: t1.state,
    })
    expect(f2.carriedSubject).toBe('What are the EU PQC deadlines?')
    expect(f2.effectiveQuestion).toBe('What are the EU PQC deadlines for banks')
    const t2 = await answer(f2.effectiveQuestion, { persona: 'architect' })
    expect(t2.state).not.toBe('data-not-loaded')
    expect(t2.state).not.toBe('not-held')
    if (t2.state === 'data-not-loaded') return
    expect(t2.groups.length).toBeGreaterThan(0)

    // Turn 3: chained geography follow-up preserves rootSubject without stacking "for banks"
    const f3 = resolveFollowUp('how about France?', {
      question: 'and for banks?',
      rootSubject: f2.rootSubject,
      state: t2.state,
    })
    expect(f3.carriedSubject).toBe('What are the EU PQC deadlines')
    expect(f3.effectiveQuestion).toBe('What are the EU PQC deadlines France')
    const t3 = await answer(f3.effectiveQuestion, { persona: 'architect' })
    expect(t3.state).not.toBe('data-not-loaded')
    expect(t3.state).not.toBe('not-held')
    if (t3.state === 'data-not-loaded') return
    expect(t3.groups.length).toBeGreaterThan(0)

    // Turn 4: standalone question resets carryover completely
    const f4 = resolveFollowUp('What is ML-KEM?', {
      question: 'how about France?',
      rootSubject: f3.rootSubject,
      state: t3.state,
    })
    expect(f4.carriedSubject).toBeNull()
    expect(f4.effectiveQuestion).toBe('What is ML-KEM?')
    expect(f4.rootSubject).toBe('What is ML-KEM')
    const t4 = await answer(f4.effectiveQuestion, { persona: 'architect' })
    expect(t4.state).not.toBe('data-not-loaded')
    expect(t4.state).not.toBe('not-held')
    if (t4.state === 'data-not-loaded') return
    expect(t4.groups.length).toBeGreaterThan(0)
  })

  it('answers through the real browser adapter with zero raw template leaks in rows', async () => {
    const res = await answer('What is ML-KEM?', { persona: 'architect' })
    expect(res.state).not.toBe('data-not-loaded')
    if (res.state === 'data-not-loaded') return
    expect(res.groups.length).toBeGreaterThan(0)
    for (const g of res.groups) {
      for (const row of g.rows) {
        expect(row.extract).not.toMatch(/\$\{[^}]+\}/)
      }
    }
  })

  it('surfaces Business Tools directly when a named tool is asked in a planning question', async () => {
    const res = await answer('How do I build a PQC risk register?', { persona: 'executive' })
    expect(res.state).not.toBe('data-not-loaded')
    if (res.state === 'data-not-loaded') return
    expect(res.groups.length).toBeGreaterThan(0)
    const toolsGroup = res.groups.find((g) => g.name === 'Tools')
    expect(toolsGroup).toBeDefined()
    expect(toolsGroup!.rows.some((r) => r.link.includes('/business/tools'))).toBe(true)
  })
})
