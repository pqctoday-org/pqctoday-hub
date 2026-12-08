// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Answers kept from before 6 Dec 2026 (in the conversation or in My work) may carry revision information the Assistant no longer
 * gives: a data file or check date in the evidence line, or the Content Revisions page, the changelog or a release note as their
 * source, name card or choices. None of it is shown; a successor answer's quoted proof is kept.
 */
import { describe, expect, it } from 'vitest'
import type { AssistantDirect, AssistantRow } from '@/services/assistant/contract'
import {
  evidenceLine,
  isRevisionTag,
  nameCardAsRow,
  prepareAnswer,
  profileCandidateTags,
  rowTagsOf,
  sourceTagOf,
  type RenderableAnswer,
} from './answerRules'
import { buildResourceTabs } from './resourceTabs'

const direct = (line: string, revision = 'Source document checked'): AssistantDirect =>
  ({
    value: 'x',
    tag: 'LIB:a',
    field: null,
    evidence: { kind: 'Library document', title: 'A', tag: 'LIB:a', revision, line },
  }) as unknown as AssistantDirect

describe('the evidence line of a stored answer', () => {
  it("keeps a successor answer's quoted proof and source", () => {
    const line =
      'Evidence: Library document: RFC 8446 (LIB:RFC 8446). Source document checked. "obsoleted by RFC 9999" Source: https://example.org/rfc. Checked against the record.'
    expect(evidenceLine(direct(line))).toBe(line)
  })
  it('shows no data file or check date from before they were removed', () => {
    const old =
      'Evidence: Library document: FIPS 203 (LIB:FIPS 203). Verified 2026-09-08, library_11242026_r6. Checked against the record.'
    expect(evidenceLine(direct(old, 'Verified 2026-09-08, library_11242026_r6'))).toBe(
      'Evidence: Library document: FIPS 203 (LIB:FIPS 203). Source document checked. Checked against the record.'
    )
    const file = evidenceLine(
      direct(
        'Evidence: Compliance framework: CNSA 2.0 (CMP:CNSA-2). Data file compliance_11182026_r3. Checked against the record.'
      )
    )
    expect(file).not.toMatch(/Data file|_r\d|\d{4}-\d{2}-\d{2}/)
  })
})

describe('revision records in a stored answer', () => {
  it('knows the Content Revisions page, the changelog and release notes', () => {
    for (const t of ['PAGE:revisions', 'PAGE:changelog', 'CHG:4.228.0'])
      expect(isRevisionTag(t)).toBe(true)
    for (const t of ['PAGE:library', 'LM-001', 'PAGE:revisions-x', undefined])
      expect(isRevisionTag(t)).toBe(false)
  })
  it('does not show a direct answer read from a release note, only resources', () => {
    const d = direct(
      'Evidence: Release note: 4.228.0 (CHG:4.228.0). Source document checked. Checked against the record.'
    )
    const stored = {
      state: 'direct',
      question: 'q',
      intent: 'fact',
      persona: null,
      answerText: '',
      note: '',
      groups: [],
      direct: { ...d, tag: 'CHG:4.228.0', evidence: { ...d.evidence, tag: 'CHG:4.228.0' } },
      source: {
        label: 'Answer drawn from',
        kind: 'Release note',
        title: '4.228.0',
        tag: 'CHG:4.228.0',
        goLink: '/go/CHG:4.228.0',
      },
    } as unknown as RenderableAnswer
    const p = prepareAnswer(stored)
    expect(p.direct).toBeNull()
    expect(p.downgraded).toBe(true)
    expect(p.source).toBeNull()
  })

  it('drops them as the source, name card or choices, and never saves them', () => {
    const src = {
      label: 'Closest source',
      kind: 'Page',
      title: 'Content Revisions',
      tag: 'PAGE:revisions',
      goLink: '/go/PAGE:revisions',
    }
    const resources = {
      state: 'resources',
      question: 'q',
      intent: 'site',
      persona: null,
      answerText: '',
      note: '',
      groups: [],
      source: src,
    } as unknown as RenderableAnswer
    expect(prepareAnswer(resources).source).toBeNull()
    expect(sourceTagOf(resources)).toBeUndefined()
    const card = {
      kind: 'Page',
      title: 'Changelog',
      tag: 'PAGE:changelog',
      link: '/changelog',
      goLink: '/go/PAGE:changelog',
      extract: '',
      taughtIn: [],
      tryIn: [],
    }
    const name = {
      state: 'name',
      question: 'q',
      intent: 'name',
      persona: null,
      answerText: '',
      note: '',
      groups: [],
      nameCard: card,
    } as unknown as RenderableAnswer
    expect(prepareAnswer(name).nameCard).toBeNull()
    expect(rowTagsOf(name)).toEqual([])
    const choices = {
      state: 'choices',
      question: 'q',
      intent: 'name',
      persona: null,
      answerText: '',
      note: '',
      groups: [],
      choices: [
        { kind: 'Release note', title: '4.228.0', tag: 'CHG:4.228.0' },
        { kind: 'Module', title: 'A', tag: 'LM-001' },
      ],
    } as unknown as RenderableAnswer
    expect(prepareAnswer(choices).choices.map((c) => c.tag)).toEqual(['LM-001'])
  })
})

describe('workshop steps in a stored answer', () => {
  const row = (tag: string, kind: string, group: AssistantRow['group']): AssistantRow =>
    ({
      kind,
      tag,
      title: tag,
      source: null,
      status: null,
      dims: null,
      extract: '',
      paidReferenceOnly: false,
      action: 'Go to page',
      link: '/',
      goLink: `/go/${tag}`,
      group,
    }) as AssistantRow
  it('keeps the Tools tab after Learn when steps were saved in the Learn group', () => {
    const stored = {
      state: 'resources',
      question: 'q',
      intent: 'concept',
      persona: null,
      answerText: '',
      note: '',
      groups: [
        {
          name: 'Learn',
          rows: [
            row('LM-008/w:config', 'Workshop step', 'Learn'),
            row('LM-008', 'Module', 'Learn'),
          ],
          more: [],
        },
        { name: 'Tools', rows: [row('TOOL:tls', 'Playground tool', 'Tools')], more: [] },
      ],
    } as unknown as RenderableAnswer
    const keys = buildResourceTabs(stored).tabs.map((t) => t.key)
    expect(keys[0]).toBe('learn')
    expect(keys.indexOf('tools')).toBeGreaterThan(0)
  })
  it('files a step name card saved without its type under Tools', () => {
    const r = nameCardAsRow({
      kind: 'Workshop step',
      title: 's',
      tag: 'LM-008/w:config',
      link: '/learn/tls-basics?tab=workshop&step=1',
      goLink: '/go/x',
      extract: '',
      taughtIn: [],
      tryIn: [],
    })
    expect(r.group).toBe('Tools')
  })
})

describe('profileCandidateTags', () => {
  it('prioritizes specific question-named entities over incidental group rows, resolves assessment variants to parent family, and excludes revision tags', () => {
    const answer = {
      state: 'resources',
      question: 'How does FIPS 140-3 apply to AES-256 and PQC?',
      intent: 'rules',
      intentLabel: 'a fact, a date or a rule',
      persona: null,
      answerText: 'Here is what the Hub holds on this.',
      note: '',
      source: {
        label: 'Closest source',
        kind: 'Module',
        title: 'Standards',
        tag: 'LM-001',
        goLink: '/go/LM-001',
      },
      groups: [
        {
          name: 'Learn',
          rows: [
            {
              kind: 'Glossary term',
              tag: 'GL:certificate-bloat',
              title: 'Certificate Bloat',
              source: null,
              status: null,
              dims: null,
              extract: '',
              paidReferenceOnly: false,
              action: 'Read here',
              link: '/glossary?term=certificate-bloat',
              goLink: '/go/GL:certificate-bloat',
              group: 'Learn',
            },
          ],
          more: [],
        },
      ],
      namedTags: [
        'CMP:FIPS-140-3',
        'assessment:aes-256',
        'CHG:4.234.0',
        'GL:post-quantum-cryptography',
      ],
    } as unknown as RenderableAnswer
    const prepared = prepareAnswer(answer)
    expect(profileCandidateTags(answer, prepared)).toEqual([
      'CMP:FIPS-140-3',
      'assessment:aes-256',
      'GL:aes',
    ])
  })

  it('returns no off-topic profile candidates for broad resource answers with no specific named entity', () => {
    const answer = {
      state: 'resources',
      question: 'How much does a PQC migration cost?',
      intent: 'fact',
      intentLabel: 'a fact, a date or a rule',
      persona: 'executive',
      answerText: 'Here is what the Hub holds on this.',
      note: '',
      source: {
        label: 'Closest source',
        kind: 'Compliance framework',
        title: 'Malaysia NACSA PQC',
        tag: 'CMP:MALAYSIA-NACSA-PQC',
        goLink: '/go/CMP:MALAYSIA-NACSA-PQC',
      },
      groups: [
        {
          name: 'References',
          rows: [
            {
              kind: 'Compliance framework',
              tag: 'CMP:MALAYSIA-NACSA-PQC',
              title: 'Malaysia NACSA PQC',
              source: null,
              status: null,
              dims: null,
              extract: '',
              paidReferenceOnly: false,
              action: 'Open reference',
              link: '/compliance',
              goLink: '/go/CMP:MALAYSIA-NACSA-PQC',
              group: 'References',
            },
          ],
          more: [],
        },
      ],
      namedTags: ['GL:post-quantum-cryptography'],
    } as unknown as RenderableAnswer
    const prepared = prepareAnswer(answer)
    expect(profileCandidateTags(answer, prepared)).toEqual([])
  })
})
