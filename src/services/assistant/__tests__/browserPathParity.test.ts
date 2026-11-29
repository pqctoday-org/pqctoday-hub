// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import { answer, forgetAssistant } from '../adapter'
import { buildEngineInput } from '../buildEngine'
import { directValueFits } from '../engineHost'
import { resolveFollowUp } from '../followUp'
import { stubKnowledgeFetch } from '../testSupport'

/**
 * Gate 1 (Hub 4.230 Wave 3): Browser-path parity & end-to-end regression suite.
 * Exercises buildEngineInput() + engineHost.ts + adapter.ts + followUp.ts over the built
 * knowledge-core.json and knowledge-text.json files so browser-path wiring never drifts
 * from the Python/TS engine.
 */
describe('Hub 4.230 Gate 1: browser-path parity', () => {
  beforeAll(() => {
    forgetAssistant()
    stubKnowledgeFetch()
  })

  afterAll(() => {
    forgetAssistant()
    vi.unstubAllGlobals()
  })

  it('passes all 5 dimensions (industry, place, nice, role, prof) through buildEngineInput()', () => {
    const core = JSON.parse(
      readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
    ) as KnowledgeCore
    const { catalogue } = buildEngineInput(core, {
      schema: 'knowledge-text/1',
      defaults: {},
      entries: {},
    })
    const allDims = Object.values(catalogue.dims)
    const hasInd = allDims.some((d) => (d.industry?.length ?? 0) > 0)
    const hasPlace = allDims.some((d) => (d.place?.length ?? 0) > 0)
    const hasRole = allDims.some((d) => (d.role?.length ?? 0) > 0)
    const hasNice = allDims.some((d) => (d.nice?.length ?? 0) > 0)
    const hasProf = allDims.some((d) => (d.prof?.length ?? 0) > 0)
    expect(hasInd).toBe(true)
    expect(hasPlace).toBe(true)
    expect(hasRole).toBe(true)
    expect(hasNice).toBe(true)
    expect(hasProf).toBe(true)
  })

  it('blocks raw requires_pqc enum values on direct answers including yes/no questions', () => {
    expect(directValueFits('Is PQC mandatory under DORA?', 'expected', 'requires_pqc')).toBe(false)
    expect(directValueFits('Is PQC mandatory under DORA?', 'guidance', 'requires_pqc')).toBe(false)
    expect(directValueFits('Is PQC mandatory under CNSA 2.0?', 'yes', 'requires_pqc')).toBe(true)
  })

  it('carries over topic deterministically for short elliptical follow-ups and resets on standalone questions', () => {
    const carried = resolveFollowUp('and for banks?', {
      question: 'What are the EU PQC deadlines?',
      rootSubject: 'What are the EU PQC deadlines?',
    })
    expect(carried.carriedSubject).toBeTruthy()
    expect(carried.effectiveQuestion).toContain('EU PQC deadlines')
    expect(carried.effectiveQuestion).toContain('for banks')

    const standalone = resolveFollowUp('What is ML-KEM?', {
      question: 'What are the EU PQC deadlines?',
      rootSubject: 'What are the EU PQC deadlines?',
    })
    expect(standalone.carriedSubject).toBeNull()
    expect(standalone.effectiveQuestion).toBe('What is ML-KEM?')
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
