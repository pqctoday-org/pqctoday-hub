// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALGORITHM_EXPLANATIONS } from '@/data/algorithmExplanations'
import { isPersonaId } from '@/data/personaIds'
import { collectionLink } from '@/data/referenceCollections'
import { ALL_BUILDINGS } from './cityBuildings'
import {
  AI_LESSONS,
  buildingAiReferences,
  nextSteps,
  paramHref,
  protocolHref,
  QUANTUM_LESSON,
  roleNextStep,
  learningFrameForUseCase,
} from './worldNext'

describe('next steps from a service', () => {
  const { useCases } = loadIndustryLandscape()
  it('name and open every document a service cites, wherever the site keeps it', () => {
    for (const u of useCases)
      for (const ref of [u.sourceLibraryRef, ...u.mechanismRefs].filter(Boolean)) {
        const link = nextSteps({ ...u, sourceLibraryRef: ref }).source!
        expect(link.label, `${u.useCaseId} ${ref}`).not.toBe('Search the Library for this document')
        expect(link.href, `${u.useCaseId} ${ref}`).not.toContain('/library?q=')
      }
  })
  it('link the lesson every use case names, and only real ones', () => {
    const named = useCases.filter((u) => u.learnModuleId)
    const linked = named.filter((u) => nextSteps(u).learn)
    // Every lesson a record names exists on the site.
    expect(linked.length).toBe(named.length)
    expect(linked.length).toBeGreaterThan(120)
    for (const u of useCases) {
      const n = nextSteps(u)
      expect(n.record.href).toContain(u.useCaseId)
      for (const t of n.tools) expect(t.href).toMatch(/^\/playground\//)
    }
    expect(useCases.filter((u) => nextSteps(u).tools.length).length).toBeGreaterThan(80)
  })

  it('find the AI and quantum lessons', () => {
    expect(AI_LESSONS.length).toBe(2)
    expect(QUANTUM_LESSON?.href).toBe('/learn/quantum-threats')
  })

  it('explain every algorithm a use case names', () => {
    const names = new Set(useCases.flatMap((u) => [...u.classicalMechanisms, ...u.pqcMechanisms]))
    const missing = [...names].filter((n) => !Object.hasOwn(ALGORITHM_EXPLANATIONS, n))
    expect(missing).toEqual([])
  })

  it('lead each role in the PQC Today tower to its learning path', () => {
    const tower = ALL_BUILDINGS.find((b) => b.id === 'pqc-today')
    const roles = (tower?.rooms ?? []).filter((r) => r.startsWith('persona-'))
    expect(roles.length).toBe(8)
    for (const r of roles) expect(isPersonaId(r.slice('persona-'.length)), r).toBe(true)
  })

  it('link Playground tools by their route without silently truncating past 2', () => {
    const kmip = useCases.find((u) => u.playgroundTools.includes('cacp-kmip'))
    expect(kmip).toBeDefined()
    const hrefs = nextSteps(kmip!).tools.map((t) => t.href)
    expect(hrefs).toContain('/playground/cacp')
    expect(hrefs).not.toContain('/playground/cacp-kmip')
    const multiTool = useCases.find((u) => u.playgroundTools.length > 2)
    expect(multiTool).toBeDefined()
    expect(nextSteps(multiTool!).tools.length).toBeGreaterThan(2)
    expect(protocolHref('tls-1-3')).toBe('/algorithms?protocol=tls-1-3')
    expect(paramHref('ML-KEM-768')).toBe('/algorithms?param=ML-KEM-768')
  })

  it('builds a non-empty LearningFrame, role next step, and AI references for every use case', () => {
    for (const u of useCases) {
      const frame = learningFrameForUseCase(u, u.migrationStatus !== 'production')
      expect(frame.shows.trim().length, u.useCaseId).toBeGreaterThan(20)
      expect(frame.limits.trim().length, u.useCaseId).toBeGreaterThan(20)
      expect(frame.withYourTools.trim().length, u.useCaseId).toBeGreaterThan(20)
    }
    expect(roleNextStep('executive')?.href).toBe('/business')
    expect(roleNextStep('developer')?.href).toBe('/playground')
    expect(roleNextStep(null)).toBeUndefined()

    // Only documents on a place's own lessons: a place without any gets none, not a common list.
    expect(buildingAiReferences([])).toEqual([])
    const aiRefs = buildingAiReferences(useCases)
    expect(aiRefs.length).toBeGreaterThan(0)
    for (const ref of aiRefs) expect(ref.href).toBe(collectionLink('ai', ref.referenceId))
  })
})
