// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { isEllipticalFollowUp, resolveFollowUp } from './followUp'

describe('resolveFollowUp (deterministic multi-turn carryover)', () => {
  const euDeadlines = {
    question: 'What are the EU PQC deadlines?',
    state: 'resources',
  }

  it.each([
    ['and for banks?', 'What are the EU PQC deadlines for banks'],
    ['for banks?', 'What are the EU PQC deadlines for banks'],
    ['what about healthcare?', 'What are the EU PQC deadlines healthcare'],
    ['how about France?', 'What are the EU PQC deadlines France'],
    ['in Germany?', 'What are the EU PQC deadlines in Germany'],
    ['under NIS2?', 'What are the EU PQC deadlines under NIS2'],
    ['also for telecom?', 'What are the EU PQC deadlines for telecom'],
    ['same for government?', 'What are the EU PQC deadlines for government'],
    ['now for developers?', 'What are the EU PQC deadlines for developers'],
    ['and in the US?', 'What are the EU PQC deadlines in the US'],
    ['and what about Australia?', 'What are the EU PQC deadlines Australia'],
    ['with hybrid TLS?', 'What are the EU PQC deadlines with hybrid TLS'],
    ['vs ML-DSA?', 'What are the EU PQC deadlines vs ML-DSA'],
    ['versus SLH-DSA?', 'What are the EU PQC deadlines versus SLH-DSA'],
  ])('carries subject for elliptical follow-up %s', (followUp, expectedEffective) => {
    const res = resolveFollowUp(followUp, euDeadlines)
    expect(res.carriedSubject).toBe('What are the EU PQC deadlines?')
    expect(res.effectiveQuestion).toBe(expectedEffective)
    expect(res.rootSubject).toBe('What are the EU PQC deadlines')
  })

  it.each([
    'What is ML-KEM?',
    'Who created SPHINCS+?',
    'When does CNSA 2.0 require ML-DSA?',
    'How does hybrid TLS work?',
    'Explain crypto agility',
    'Compare ML-KEM-768 and ML-KEM-1024',
    'Does DORA require PQC?',
    'List FIPS 203 products',
    'Show me the CBOM builder',
    'Where is the playground?',
    'and for banks in the EU what are all the specific compliance timelines and tools',
  ])('resets automatically for standalone question: %s', (standalone) => {
    const res = resolveFollowUp(standalone, euDeadlines)
    expect(res.carriedSubject).toBeNull()
    expect(res.effectiveQuestion).toBe(standalone)
  })

  it('chains 3 turns cleanly using rootSubject without accumulating stale modifiers', () => {
    const turn2 = resolveFollowUp('and for banks?', euDeadlines)
    const turn3 = resolveFollowUp('what about healthcare?', {
      question: 'and for banks?',
      rootSubject: turn2.rootSubject,
      state: 'resources',
    })
    expect(turn3.effectiveQuestion).toBe('What are the EU PQC deadlines healthcare')
    expect(turn3.carriedSubject).toBe('What are the EU PQC deadlines')
  })

  it('never carries over from a not-held or data-not-loaded prior turn', () => {
    const notHeld = resolveFollowUp('and for banks?', {
      question: 'sourdough starter feeding schedule',
      state: 'not-held',
    })
    expect(notHeld.carriedSubject).toBeNull()
    expect(notHeld.effectiveQuestion).toBe('and for banks?')

    const noPrior = resolveFollowUp('and for banks?', null)
    expect(noPrior.carriedSubject).toBeNull()
    expect(isEllipticalFollowUp('and for banks?')).toBe(true)
  })
})
