// SPDX-License-Identifier: AGPL-3.0-only
import { afterAll, describe, expect, it, vi } from 'vitest'
import { answer, forgetAssistant } from '@/services/assistant/adapter'
import type { AssistantAnswer } from '@/services/assistant/contract'
import { stubKnowledgeFetch } from '@/services/assistant/testSupport'
import { nameCardAsRow, type RenderableAnswer } from './answerRules'
import { buildResourceTabs, tabOf } from './resourceTabs'

describe('the name card sits on the tab of its record type', () => {
  stubKnowledgeFetch()
  afterAll(() => {
    vi.unstubAllGlobals()
    forgetAssistant()
  })

  // Each of these records carries a library tag and a type that belongs on another tab (handoff 2.10, I2).
  it.each([
    ['ANSSI PQC Follow-up Paper', 'LIB:ANSSI PQC Follow-up Paper', 'guidance', 'compliance'],
    ['NIST CSWP 39', 'LIB:NIST CSWP 39', 'framework', 'compliance'],
    ['Falcon-Spec-v12', 'LIB:Falcon-Spec-v12', 'algorithm', 'algorithms'],
  ])('"%s" opens under its type tab', async (question, tag, type, tab) => {
    const a = (await answer(question)) as AssistantAnswer
    expect(a.state).toBe('name')
    if (a.state !== 'name') return
    expect(a.nameCard.tag).toBe(tag)
    expect(a.nameCard.type).toBe(type)
    expect(tabOf(nameCardAsRow(a.nameCard))).toBe(tab)
    const built = buildResourceTabs(a as RenderableAnswer)
    expect(built.tabs.find((t) => t.key === tab)?.rows.map((r) => r.tag)).toContain(tag)
    expect(built.tabs.find((t) => t.key === 'library')?.rows.map((r) => r.tag) ?? []).not.toContain(
      tag
    )
  })

  it('leaves the tab to the tag when the card has no type', () => {
    const row = nameCardAsRow({
      kind: 'Library document',
      title: 'x',
      tag: 'LIB:x',
      link: '/library',
      goLink: '/go/LIB:x',
      extract: '',
      taughtIn: [],
      tryIn: [],
    })
    expect(row.type).toBeUndefined()
    expect(tabOf(row)).toBe('library')
  })

  it("files a name card under its record's own group, so its tab keeps the fixed group order", () => {
    const card = (tag: string, link: string, type: string) =>
      nameCardAsRow({
        kind: 'x',
        title: 'x',
        tag,
        type,
        link,
        goLink: `/go/${tag}`,
        extract: '',
        taughtIn: [],
        tryIn: [],
      })
    expect(card('LM-008', '/learn/tls-basics', 'module').group).toBe('Learn')
    expect(card('TOOL:x', '/playground?tool=x', 'tool').group).toBe('Tools')
    expect(card('LM-001/w:a', '/learn/pqc-101?tab=workshop&step=1', 'step').group).toBe('Tools')
    expect(card('GL:ml-kem', '/learn?glossary=ML-KEM', 'term').group).toBe('References')
    expect(card('ALG:ML-KEM', '/algorithms?alg=ML-KEM', 'algorithm').group).toBe('Data pages')
  })
})
