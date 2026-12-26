// SPDX-License-Identifier: AGPL-3.0-only
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { answer, forgetAssistant } from './adapter'
import type { AssistantAnswer } from './contract'
import { answerFromAiFindings } from './engine/aiFindingsReader'
import type { Catalogue } from './engine/answerer'
import type { Rec } from './engine/strict'
import { stubKnowledgeFetch } from './testSupport'

type Held = Exclude<AssistantAnswer, { state: 'data-not-loaded' }>
const held = (a: AssistantAnswer | undefined): Held => {
  if (!a || a.state === 'data-not-loaded') throw new Error('the data did not load')
  return a
}

function allLinks(res: Held): string[] {
  const out: string[] = []
  for (const g of res.groups) {
    for (const r of g.rows) out.push(r.link)
    for (const r of g.more) out.push(r.link)
  }
  return out
}

function isAiDocLink(link: string): boolean {
  return /^\/ai\?id=AI(?:%3A|:)/i.test(link)
}

describe('Track 1: AI-findings Assistant answers (real Hub knowledge files)', () => {
  beforeAll(() => {
    forgetAssistant()
    stubKnowledgeFetch()
  })

  afterAll(() => {
    vi.unstubAllGlobals()
    forgetAssistant()
  })

  it('answers "Can AI break ML-KEM?" from reviewed findings with conditions and an /ai?id=AI: link (never a bare "No")', async () => {
    const res = held(await answer('Can AI break ML-KEM?'))
    expect(res.state).toBe('direct')
    if (res.state !== 'direct') return
    expect(res.direct.field).toBe('ai_findings')
    expect(res.direct.value.trim().toLowerCase()).not.toBe('no')
    expect(res.direct.value).toMatch(/Conditions:/i)
    expect(res.direct.value).toMatch(/ML-KEM|lattice|broken/i)
    const links = allLinks(res)
    expect(links.some(isAiDocLink)).toBe(true)
    const refGroup = res.groups.find((g) => g.name === 'References')
    expect(refGroup?.rows.some((r) => isAiDocLink(r.link))).toBe(true)
  })

  it('answers "Can AI find and patch cryptographic vulnerabilities?" from reviewed findings with conditions and an /ai?id=AI: link', async () => {
    const res = held(await answer('Can AI find and patch cryptographic vulnerabilities?'))
    expect(res.state).toBe('direct')
    if (res.state !== 'direct') return
    expect(res.direct.field).toBe('ai_findings')
    expect(res.direct.value).toMatch(/Conditions:/i)
    expect(res.direct.value).toMatch(/vulnerabilit|patch|fix|repair|audit/i)
    expect(allLinks(res).some(isAiDocLink)).toBe(true)
  })

  it('answers "How is AI used for proactive or reactive remediation?" instead of refusing as not held', async () => {
    const res = held(await answer('How is AI used for proactive or reactive remediation?'))
    expect(res.state).toBe('direct')
    if (res.state !== 'direct') return
    expect(res.direct.field).toBe('ai_findings')
    expect(res.direct.value).toMatch(/Conditions:/i)
    expect(allLinks(res).some(isAiDocLink)).toBe(true)
  })
})

describe('Track 1: AI-findings reader data-driven & no-overstatement invariants', () => {
  function makeFixture(
    docs: Array<{ id: string; title: string; link: string; status?: string; text: string }>
  ): { catalogue: Catalogue; records: Map<string, Rec> } {
    const records = new Map<string, Rec>()
    const passages = docs.map((d) => {
      records.set(d.id, {
        id: d.id,
        key: d.id.replace(/^LIB:/, ''),
        label: d.title,
        link: d.link,
        type: 'document',
        family: 'library',
        status: d.status ?? 'active',
        fields: {},
      })
      return { link: d.link, title: d.title, text: d.text, source: 'library' }
    })
    const catalogue: Catalogue = {
      resources: [],
      passages,
      curriculum: null,
      dims: {},
      inputs: [],
      filePrefix: {},
    }
    return { catalogue, records }
  }

  it('changes the answer when the Hub data changes and disappears when the record is removed', () => {
    const v1 = makeFixture([
      {
        id: 'LIB:AI-SYN-1',
        title: 'Synthetic Lattice Study',
        link: '/ai?id=AI%3AAI-SYN-1',
        text: [
          'Reviewed finding (threat): No break of ML-KEM-768 was demonstrated in 2026.',
          'Conditions: Bounded to 100 GPU-hours on toy parameters.',
          'Evidence kind: developer-report',
        ].join('\n'),
      },
    ])
    const ans1 = answerFromAiFindings('Can AI break ML-KEM-768?', v1.catalogue, v1.records)
    expect(ans1).not.toBeNull()
    expect(ans1?.value).toContain('No break of ML-KEM-768 was demonstrated in 2026.')
    expect(ans1?.value).toContain('Conditions: Bounded to 100 GPU-hours on toy parameters.')
    expect(ans1?.value).toContain('Evidence: Developer report.')
    expect(ans1?.value).not.toContain('Independent test')

    // Mutate value -> answer changes with data
    const v2 = makeFixture([
      {
        id: 'LIB:AI-SYN-1',
        title: 'Synthetic Lattice Study',
        link: '/ai?id=AI%3AAI-SYN-1',
        text: [
          'Reviewed finding (threat): Updated finding for ML-KEM-768 under revised setup.',
          'Conditions: Revised 500 GPU-hour evaluation.',
          'Evidence kind: independent-test',
        ].join('\n'),
      },
    ])
    const ans2 = answerFromAiFindings('Can AI break ML-KEM-768?', v2.catalogue, v2.records)
    expect(ans2?.value).toContain('Updated finding for ML-KEM-768 under revised setup.')
    expect(ans2?.value).toContain('Evidence: Independent test.')

    // Remove record -> answer disappears
    const empty = makeFixture([])
    expect(
      answerFromAiFindings('Can AI break ML-KEM-768?', empty.catalogue, empty.records)
    ).toBeNull()
  })

  it('shows up to 3 distinct documents with their own evidence kinds instead of merging differing findings', () => {
    const fx = makeFixture([
      {
        id: 'LIB:AI-A',
        title: 'Study A',
        link: '/ai?id=AI%3AAI-A',
        text: 'Reviewed finding (remediation): Study A patched 60% of cryptographic vulnerabilities.\nConditions: C repos.\nEvidence kind: independent-test',
      },
      {
        id: 'LIB:AI-B',
        title: 'Study B',
        link: '/ai?id=AI%3AAI-B',
        text: 'Reviewed finding (remediation): Study B patched 85% of cryptographic vulnerabilities.\nConditions: Vendor benchmark.\nEvidence kind: developer-report',
      },
      {
        id: 'LIB:AI-C',
        title: 'Study C',
        link: '/ai?id=AI%3AAI-C',
        text: 'Reviewed finding (remediation): Study C patched 40% of cryptographic vulnerabilities.\nConditions: Real-world PRs.\nEvidence kind: independent-test',
      },
      {
        id: 'LIB:AI-D',
        title: 'Study D',
        link: '/ai?id=AI%3AAI-D',
        text: 'Reviewed finding (remediation): Study D patched 20% of cryptographic vulnerabilities.\nConditions: Legacy code.\nEvidence kind: opinion-or-guidance',
      },
    ])
    const ans = answerFromAiFindings(
      'Can AI patch cryptographic vulnerabilities?',
      fx.catalogue,
      fx.records
    )
    expect(ans).not.toBeNull()
    expect(ans?.selected).toHaveLength(3)
    expect(ans?.members).toHaveLength(3)
    expect(ans?.value).toContain('Evidence: Independent test.')
    expect(ans?.value).toContain('Evidence: Developer report.')
  })
})
