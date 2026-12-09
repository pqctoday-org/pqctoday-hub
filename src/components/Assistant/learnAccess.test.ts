// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { AssistantRow } from '@/services/assistant/contract'
import type { RenderableAnswer } from './answerRules'
import { extractLearnAccess, resourceModeOf } from './learnAccess'

function row(overrides: Partial<AssistantRow> & { tag: string; title: string }): AssistantRow {
  return {
    kind: 'Module',
    source: null,
    status: null,
    dims: null,
    extract: 'Lesson extract.',
    paidReferenceOnly: false,
    link: '/learn/pqc-101',
    goLink: `/go/${overrides.tag}`,
    group: 'Learn',
    action: 'Go to page',
    ...overrides,
  }
}

describe('resourceModeOf', () => {
  it('distinguishes static reading, interactive workshops, hands-on tools, and quizzes', () => {
    expect(
      resourceModeOf(
        row({
          tag: 'LM-001/s:algorithms',
          link: '/learn/pqc-101?section=algorithms',
          title: 'Algorithms',
        })
      )
    ).toBe('static-reading')
    expect(
      resourceModeOf(
        row({
          tag: 'LM-001/w:first-six-actions',
          link: '/learn/pqc-101?tab=workshop&step=4',
          title: 'First six actions',
          group: 'Tools',
        })
      )
    ).toBe('interactive-workshop')
    expect(
      resourceModeOf(
        row({ tag: 'PT-001', link: '/playground/slh-dsa', title: 'SLH-DSA Lab', group: 'Tools' })
      )
    ).toBe('hands-on-tool')
    expect(
      resourceModeOf(
        row({
          tag: 'QC:hybrid-crypto',
          link: '/learn/quiz?category=hybrid-crypto',
          title: 'Hybrid Quiz',
        })
      )
    ).toBe('quiz')
  })
})

describe('extractLearnAccess', () => {
  it('prefers section deep-link for Read and workshop step for Practice alongside Quiz', () => {
    const answer: RenderableAnswer = {
      state: 'resources',
      intent: 'learning',
      intentLabel: 'learning material',
      question: 'Where can I learn hybrid X.509?',
      notHeld: false,
      persona: null,
      answerText: 'Here are the learning resources.',
      note: '',
      source: null,
      groups: [
        {
          name: 'Learn',
          rows: [
            row({ tag: 'LM-010', link: '/learn/hybrid-crypto', title: 'Hybrid Cryptography' }),
            row({
              tag: 'LM-010/s:x509-formats',
              link: '/learn/hybrid-crypto?section=x509-formats',
              title: 'Hybrid X.509 Certificate Formats',
            }),
            row({
              tag: 'QC:hybrid-crypto',
              link: '/learn/quiz?category=hybrid-crypto',
              title: 'Hybrid Cryptography Quiz',
            }),
          ],
          more: [],
        },
        {
          name: 'Tools',
          rows: [
            row({
              tag: 'BT:vendor-scorecard',
              link: '/business/tools/vendor-scorecard',
              title: 'Vendor Scorecard',
              group: 'Tools',
            }),
            row({
              tag: 'LM-010/w:cert-builder',
              link: '/learn/hybrid-crypto?tab=workshop&step=2',
              title: 'Step 2: Build a Hybrid Certificate',
              group: 'Tools',
            }),
          ],
          more: [],
        },
      ],
    }

    const links = extractLearnAccess(answer)
    expect(links.map((l) => [l.slot, l.badge, l.tag])).toEqual([
      ['read', 'Read', 'LM-010/s:x509-formats'],
      ['practice', 'Workshop', 'LM-010/w:cert-builder'],
      ['quiz', 'Quiz', 'QC:hybrid-crypto'],
    ])
  })

  it('returns empty list for not-held answers', () => {
    const answer: RenderableAnswer = {
      state: 'not-held',
      intent: 'not_fact',
      question: 'What is the weather?',
      persona: null,
      answerText: 'Not covered.',
      note: 'Scope note.',
      groups: [],
    }
    expect(extractLearnAccess(answer)).toEqual([])
  })
})
