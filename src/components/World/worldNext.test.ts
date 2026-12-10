// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { AI_LESSONS, nextSteps, QUANTUM_LESSON } from './worldNext'

describe('next steps from a service', () => {
  const { useCases } = loadIndustryLandscape()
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
})
