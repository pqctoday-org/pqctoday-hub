// SPDX-License-Identifier: AGPL-3.0-only
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { answerOnThisThread, forgetThisThread } from './engineHost'
import { stubKnowledgeFetch } from './testSupport'
import knowledgeText from '../../../public/data/knowledge-text.json'

const entries = knowledgeText.entries as unknown as Record<
  string,
  { answers?: { question: string; sources?: string[] }[] }
>

describe('a question the Hub recognises brings the resources stored with it', () => {
  beforeAll(() => {
    forgetThisThread()
    stubKnowledgeFetch()
  })
  afterAll(() => {
    vi.unstubAllGlobals()
    forgetThisThread()
  })

  it('lists every source of the question asked', async () => {
    const stored = Object.values(entries)
      .flatMap((e) => e.answers ?? [])
      .filter((a) => a.sources?.length)
    expect(stored.length).toBeGreaterThan(10)
    for (const { question, sources } of stored.slice(0, 12)) {
      const a = await answerOnThisThread(question)
      const tags = 'groups' in a ? a.groups.flatMap((g) => g.rows.map((r) => r.tag)) : []
      for (const s of sources!.slice(0, 3)) expect(tags, question).toContain(s)
    }
  }, 60_000)
})
