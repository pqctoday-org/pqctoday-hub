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

  it('synthesizes a 1-click Quiz button for /learn/tls-basics when no explicit QC: row is returned', () => {
    const answer: RenderableAnswer = {
      state: 'resources',
      intent: 'learning',
      intentLabel: 'learning material',
      question: 'How does TLS 1.3 use PQC?',
      notHeld: false,
      persona: null,
      answerText: 'Here are the TLS learning resources.',
      note: '',
      source: null,
      groups: [
        {
          name: 'Learn',
          rows: [
            row({ tag: 'LM-002', link: '/learn/tls-basics', title: 'TLS Basics' }),
            row({
              tag: 'LM-002/s:hybrid-handshake',
              link: '/learn/tls-basics?section=hybrid-handshake',
              title: 'Hybrid Handshake',
            }),
          ],
          more: [],
        },
        {
          name: 'Tools',
          rows: [
            row({
              tag: 'LM-002/w:tls-handshake',
              link: '/learn/tls-basics?tab=workshop&step=1',
              title: 'Step 1: Inspect a Hybrid TLS Handshake',
              group: 'Tools',
            }),
          ],
          more: [],
        },
      ],
    }

    const links = extractLearnAccess(answer)
    expect(links.map((l) => [l.slot, l.badge, l.tag, l.link])).toEqual([
      ['read', 'Read', 'LM-002/s:hybrid-handshake', '/learn/tls-basics?section=hybrid-handshake'],
      ['practice', 'Workshop', 'LM-002/w:tls-handshake', '/learn/tls-basics?tab=workshop&step=1'],
      ['quiz', 'Quiz', 'QC:tls-basics', '/learn/quiz?category=tls-basics'],
    ])
    expect(links[2].title).toBe('TLS Basics quiz')
  })

  it('maps a custody module to its resolved shared quiz category (digital-assets)', () => {
    const answer: RenderableAnswer = {
      state: 'resources',
      intent: 'learning',
      intentLabel: 'learning material',
      question: 'How do custody controls protect against quantum threats?',
      notHeld: false,
      persona: null,
      answerText: 'Here is the custody module.',
      note: '',
      source: null,
      groups: [
        {
          name: 'Learn',
          rows: [
            row({
              tag: 'LM-050',
              link: '/learn/custody-threats-controls',
              title: 'Custody Threats & Controls',
            }),
          ],
          more: [],
        },
      ],
    }

    const links = extractLearnAccess(answer)
    expect(links.map((l) => [l.slot, l.tag, l.link])).toEqual([
      ['read', 'LM-050', '/learn/custody-threats-controls'],
      ['quiz', 'QC:digital-assets', '/learn/quiz?category=digital-assets'],
    ])
  })

  it('does not synthesize a quiz button when the module has no category in QUIZ_CATEGORIES', () => {
    const answer: RenderableAnswer = {
      state: 'resources',
      intent: 'learning',
      intentLabel: 'learning material',
      question: 'Where is the synthetic module?',
      notHeld: false,
      persona: null,
      answerText: 'Here is the module.',
      note: '',
      source: null,
      groups: [
        {
          name: 'Learn',
          rows: [
            row({
              tag: 'LM-999',
              link: '/learn/non-existent-quiz-module',
              title: 'Non-Existent Quiz Module',
            }),
          ],
          more: [],
        },
      ],
    }

    const links = extractLearnAccess(answer)
    expect(links.map((l) => l.slot)).toEqual(['read'])
  })

  it('marks Read completed and promotes Workshop first when the module is already completed', () => {
    const answer: RenderableAnswer = {
      state: 'resources',
      intent: 'learning',
      intentLabel: 'learning material',
      question: 'TLS PQC resources',
      notHeld: false,
      persona: null,
      answerText: 'TLS resources.',
      note: '',
      source: null,
      groups: [
        {
          name: 'Learn',
          rows: [row({ tag: 'LM-002', link: '/learn/tls-basics', title: 'TLS Basics' })],
          more: [],
        },
        {
          name: 'Tools',
          rows: [
            row({
              tag: 'LM-002/w:tls-handshake',
              link: '/learn/tls-basics?tab=workshop&step=1',
              title: 'Inspect a Hybrid TLS Handshake',
              group: 'Tools',
            }),
          ],
          more: [],
        },
      ],
    }

    const links = extractLearnAccess(answer, { completedModules: { 'tls-basics': true } })
    expect(links.map((l) => l.slot)).toEqual(['practice', 'read', 'quiz'])
    expect(links[1].completed).toBe(true)
    expect(links[0].completed).toBeUndefined()
  })

  it('marks an Exercises practice link as practiced when present in practicedExercises', () => {
    const answer: RenderableAnswer = {
      state: 'resources',
      intent: 'learning',
      intentLabel: 'learning material',
      question: 'TLS exercises',
      notHeld: false,
      persona: null,
      answerText: 'TLS exercises.',
      note: '',
      source: null,
      groups: [
        {
          name: 'Learn',
          rows: [row({ tag: 'LM-002', link: '/learn/tls-basics', title: 'TLS Basics' })],
          more: [],
        },
        {
          name: 'Tools',
          rows: [
            row({
              tag: 'LM-002/e:exercises',
              link: '/learn/tls-basics?tab=exercises',
              title: 'TLS Basics Exercises',
              group: 'Tools',
            }),
          ],
          more: [],
        },
      ],
    }

    const links = extractLearnAccess(answer, {
      practicedExercises: { 'tls-basics': 1700000000000 },
    })
    const practice = links.find((l) => l.slot === 'practice')
    expect(practice?.practiced).toBe(true)
  })
})
