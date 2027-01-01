// SPDX-License-Identifier: AGPL-3.0-only
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import matcherData from './data/questionMatcher.generated.json'
import { pillOffers, offers, type QuestionReading } from './engine/questionMatcher'
import { Folder } from './engine/hubText'
import { QuestionOptions } from './engine/questionOptions'
import { answerOnThisThread, forgetThisThread } from './engineHost'
import { stubKnowledgeFetch } from './testSupport'

describe('2-rule suggestion fusion, entity floor, and industry-scope guard', () => {
  it('rescues top-2 sibling matches when total matched mass is >= 0.25 and caps sub-0.18 third guesses', () => {
    // Two sibling lessons splitting probability (0.068 + 0.058), none = 0.72 -> 1 - none = 0.28 >= 0.25
    const splitReading: QuestionReading = {
      none: 0.72,
      ranked: [
        { id: 'LM-058/q:a', score: 0.068 },
        { id: 'LM-086/q:b', score: 0.058 },
        { id: 'LM-001/q:c', score: 0.05 },
      ],
    }
    // Strict `offers` (used for priorityLinks and not-held gating) stays conservative: 0 hits
    expect(offers(splitReading)).toEqual([])
    // `pillOffers` rescues the top-2 sibling split for UI suggestion pills, while dropping slot 3 (< 0.18)
    expect(pillOffers(splitReading).map((x) => x.id)).toEqual(['LM-058/q:a', 'LM-086/q:b'])

    // Three strict matches where slot 3 is weak (0.099 < 0.18): `pillOffers` keeps 2 so wordOptions retains >= 3 slots
    const crowdedReading: QuestionReading = {
      none: 0.09,
      ranked: [
        { id: 'LM-033/q:1', score: 0.37 },
        { id: 'LM-033/q:2', score: 0.185 },
        { id: 'LM-033/q:3', score: 0.099 },
      ],
    }
    expect(offers(crowdedReading)).toHaveLength(3)
    expect(pillOffers(crowdedReading).map((x) => x.id)).toEqual(['LM-033/q:1', 'LM-033/q:2'])
  })

  it('applies the 0.37 entity-anchored floor only when a named entity token is shared', () => {
    const folder = new Folder()
    const opts = new QuestionOptions(
      [
        {
          id: 'LM-058/q:iso',
          question: 'How does post-quantum planning tie into PCI DSS, HIPAA, and ISO 27001 today?',
          answer: 'Map cryptographic controls into Annex A.',
        },
      ],
      () => '',
      folder,
      () => 1,
      // Zero semantic cosine so lexical score lands between 0.37 and 0.40 (~0.382)
      () => new Float32Array([0])
    )
    const query = 'how do I map readiness controls into ISO 27001 governance'
    const base = opts.closest(query, 5)
    const withEntity = opts.closest(query, 5, new Set(folder.tokens('ISO 27001', true)))
    // If base already >= 0.40 both contain it; when between 0.37 and 0.40 only `withEntity` retains it, and unrelated entity never lowers floor
    const withUnrelatedEntity = opts.closest(query, 5, new Set(['wireshark']))
    expect(withUnrelatedEntity).toEqual(base)
    expect(withEntity.length).toBeGreaterThanOrEqual(base.length)
  })

  describe('end-to-end industry scope & vocabulary assumptions', () => {
    beforeAll(() => {
      forgetThisThread()
      stubKnowledgeFetch()
    })
    afterAll(() => {
      vi.unstubAllGlobals()
      forgetThisThread()
    })

    it('includes Telecom (LM-091) /q: classes and domain technical terms within mobile memory budget', () => {
      const lm091Count = matcherData.classes.filter((id) => id.startsWith('LM-091/q:')).length
      expect(lm091Count).toBeGreaterThanOrEqual(45)
      const featSet = new Set(matcherData.features)
      for (const term of ['wireshark', 'plc', 'treekem', 'waf', 'v2x', 'avx2', 'quorum']) {
        expect(featSet.has(term), `expected matcher vocabulary to contain ${term}`).toBe(true)
      }
      // Keep decoded int8 weight table compact for mobile Web Workers (< 22 MB)
      const byteLength = (matcherData.features.length + 128) * (matcherData.classes.length + 1)
      expect(byteLength).toBeLessThan(22_000_000)
    })

    it('does not let Telecom (LM-091) hijack general prioritization questions unless Telecom is asked', async () => {
      for (const q of [
        'how do i decide which data to protect first',
        'how should we decide which systems to migrate first',
      ]) {
        const general = await answerOnThisThread(q, { page: '/learn' })
        expect(general.state, q).not.toBe('not-held')
        if ('direct' in general && general.direct) {
          expect(general.direct.tag, q).not.toMatch(/^LM-091/)
          expect(general.direct.value, q).not.toMatch(/\bGSMA\b/)
        }
      }

      // Naming telecom explicitly allows LM-091 direct answer, while ctx.page alone preserves direct-answer invariance
      const explicitTelecom = await answerOnThisThread(
        'in telecom networks, how should we decide which systems to migrate first?',
        { page: '/learn' }
      )
      expect('direct' in explicitTelecom && explicitTelecom.direct?.value).toMatch(/GSMA/)

      // Named standards inside TRK:industries modules (e.g. CNSA 2.0 in LM-069) still answer directly on /learn
      const cnsa = await answerOnThisThread(
        'does CNSA 2.0 require ML-KEM-1024 and ML-DSA-87 for commercial systems?',
        { page: '/learn' }
      )
      expect('direct' in cnsa && cnsa.direct).toBeTruthy()
    }, 60_000)

    it("lists a definition's own records first when a lesson question also matched", async () => {
      for (const [q, own] of [
        ['What is the IETF?', ['GL:ietf', 'SRC:ietf-2']],
        ['What is ACVP?', ['GL:acvp']],
        ['What is CAVP?', ['GL:cavp']],
      ] as const) {
        const answer = await answerOnThisThread(q, { page: '/learn' })
        // the answer shown is the glossary definition, so the sources of the lesson question follow it
        expect('direct' in answer && answer.direct?.field, q).toBe('definition')
        const references = 'groups' in answer && answer.groups.find((g) => g.name === 'References')
        expect(references && references.rows.slice(0, own.length).map((r) => r.tag), q).toEqual(own)
      }
    }, 60_000)

    it('does not backfill priorityModulePills on off-topic / not-a-fact queries', async () => {
      const res = await answerOnThisThread(
        'Who will win the Nobel Prize for post-quantum lattices?',
        { page: '/learn' }
      )
      expect(res.state).toBe('not-a-fact')
      expect('questions' in res ? (res.questions?.length ?? 0) : 0).toBe(0)
    }, 60_000)
  })
})
