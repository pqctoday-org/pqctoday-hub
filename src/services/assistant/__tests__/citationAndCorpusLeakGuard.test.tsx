// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'fs'
import path from 'path'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { SourceLineBlock } from '@/components/Assistant/AssistantAnswerView'
import { ResourceStepper } from '@/components/Assistant/ResourceStepper'
import { buildResourceTabs, START_NAV } from '@/components/Assistant/resourceTabs'
import type { RenderableAnswer } from '@/components/Assistant/answerRules'
import {
  CORPUS_LEAK_MARKERS,
  detectCorpusLeakMarkers,
  formatCitationLabel,
  isRawInternalCitationId,
  sanitizeCorpusChunks,
  sanitizeCorpusText,
  type CorpusChunkLike,
} from '@/services/assistant/citationLabels'
import { assistantGoLink } from '@/services/assistant/contract'
import { broadMatch, makeRow } from '@/test/fixtures/assistantAnswers'

describe('citationLabels formatting', () => {
  it('maps raw internal LM-* and TOOL:* IDs to human-readable labels', () => {
    const cases: Array<[string, string]> = [
      ['LM-021/s:openssl', 'Module 21 · OpenSSL'],
      ['LM-008/w:config', 'Module 8 · Workshop: Config'],
      ['LM-001/e:exercises', 'Module 1 · Practice Exercises'],
      ['LM-021', 'Module 21'],
      ['TOOL:hybrid-encrypt', 'Tool · Hybrid Encryption'],
      ['TOOL:assess', 'Tool · Risk Assessment'],
      ['TOOL:openssl-studio', 'Tool · OpenSSL Studio'],
      ['BT:risk-register', 'Business Tool · Risk Register'],
      ['PT-033', 'Playground Tool 33'],
      ['PAGE:library', 'Page · PQC Library'],
      ['PL:kmip3:async', 'Lab · KMIP 3 · Async'],
    ]

    for (const [raw, expected] of cases) {
      const formatted = formatCitationLabel(raw)
      expect(formatted).toBe(expected)
      expect(isRawInternalCitationId(formatted)).toBe(false)
      expect(formatted).not.toContain('LM-021/s:')
      expect(formatted).not.toContain('TOOL:')
    }
  })

  it('preserves canonical standards and glossary citation codes', () => {
    expect(formatCitationLabel('CMP:CNSA-2')).toBe('CMP:CNSA-2')
    expect(formatCitationLabel('LIB:FIPS 203')).toBe('LIB:FIPS 203')
    expect(formatCitationLabel('GL:ml-kem')).toBe('GL:ml-kem')
  })

  it('detects raw internal citation prefixes when present in user-facing text', () => {
    expect(isRawInternalCitationId('LM-021/s:openssl')).toBe(true)
    expect(isRawInternalCitationId('TOOL:hybrid-encrypt')).toBe(true)
    expect(isRawInternalCitationId('TOOL:assess')).toBe(true)
    expect(isRawInternalCitationId('From: Tool: Risk Assessment (TOOL:assess)')).toBe(true)
    expect(isRawInternalCitationId('Module 21 · OpenSSL')).toBe(false)
    expect(isRawInternalCitationId('Tool · Hybrid Encryption')).toBe(false)
  })
})

describe('Assistant citation display components', () => {
  it('ResourceStepper hides raw LM-021/s: and TOOL: IDs while preserving data-tag for routing/testing', () => {
    const answer = {
      ...(broadMatch as RenderableAnswer),
      groups: [
        {
          name: 'Learn' as const,
          rows: [
            makeRow({
              kind: 'Section',
              tag: 'LM-021/s:openssl',
              title: 'OpenSSL & libcrypto',
              action: 'Go to section',
              link: '/learn/crypto-apis?section=openssl',
              group: 'Learn',
            }),
          ],
          more: [],
        },
        {
          name: 'Tools' as const,
          rows: [
            makeRow({
              kind: 'Playground tool',
              tag: 'TOOL:hybrid-encrypt',
              title: 'Hybrid Encryption',
              action: 'Try it here',
              link: '/playground/hybrid-encrypt',
              group: 'Tools',
            }),
            makeRow({
              kind: 'Assessment',
              tag: 'TOOL:assess',
              title: 'Risk Assessment',
              action: 'Go to page',
              link: '/assess',
              group: 'Tools',
            }),
          ],
          more: [],
        },
      ],
    } as RenderableAnswer

    const built = buildResourceTabs(answer)
    const { rerender } = render(
      <ResourceStepper
        tabs={built.tabs}
        rankOf={built.rankOf}
        nav={START_NAV}
        onNav={vi.fn()}
        panelId="panel"
        tabId={(k) => `tab-${k}`}
        question="How does OpenSSL support PQC?"
        onAction={vi.fn()}
      />
    )

    const learnPanel = screen.getByRole('tabpanel')
    expect(learnPanel).toHaveAttribute('data-tag', 'LM-021/s:openssl')
    expect(within(learnPanel).getByText('Module 21 · OpenSSL')).toBeInTheDocument()
    expect(learnPanel.textContent).not.toContain('LM-021/s:openssl')

    rerender(
      <ResourceStepper
        tabs={built.tabs}
        rankOf={built.rankOf}
        nav={{ tab: 'tools', index: 0 }}
        onNav={vi.fn()}
        panelId="panel"
        tabId={(k) => `tab-${k}`}
        question="How does hybrid encryption work?"
        onAction={vi.fn()}
      />
    )
    const hybridPanel = screen.getByRole('tabpanel')
    expect(hybridPanel).toHaveAttribute('data-tag', 'TOOL:hybrid-encrypt')
    expect(within(hybridPanel).getByText('Tool · Hybrid Encryption')).toBeInTheDocument()
    expect(hybridPanel.textContent).not.toContain('TOOL:hybrid-encrypt')

    rerender(
      <ResourceStepper
        tabs={built.tabs}
        rankOf={built.rankOf}
        nav={{ tab: 'tools', index: 1 }}
        onNav={vi.fn()}
        panelId="panel"
        tabId={(k) => `tab-${k}`}
        question="Where do I run an assessment?"
        onAction={vi.fn()}
      />
    )
    const assessPanel = screen.getByRole('tabpanel')
    expect(assessPanel).toHaveAttribute('data-tag', 'TOOL:assess')
    expect(within(assessPanel).getByText('Tool · Risk Assessment')).toBeInTheDocument()
    expect(assessPanel.textContent).not.toContain('TOOL:assess')
  })

  it('SourceLineBlock formats internal source tags and preserves /go/<tag> routes', () => {
    const { rerender } = render(
      <MemoryRouter>
        <SourceLineBlock
          source={{
            label: 'Closest source',
            kind: 'Section',
            title: 'OpenSSL & libcrypto',
            tag: 'LM-021/s:openssl',
            goLink: assistantGoLink('LM-021/s:openssl'),
          }}
          link={assistantGoLink('LM-021/s:openssl')}
        />
      </MemoryRouter>
    )

    const lmLink = screen.getByRole('link')
    expect(lmLink).toHaveAttribute('href', '/go/LM-021/s:openssl')
    expect(lmLink).toHaveAttribute('data-source-tag', 'LM-021/s:openssl')
    expect(lmLink.textContent).toBe('Closest: Section: OpenSSL & libcrypto (Module 21 · OpenSSL)')
    expect(lmLink.textContent).not.toContain('LM-021/s:')
    expect(lmLink.getAttribute('title')).not.toContain('LM-021/s:')

    rerender(
      <MemoryRouter>
        <SourceLineBlock
          source={{
            label: 'Closest source',
            kind: 'Assessment',
            title: 'Risk Assessment',
            tag: 'TOOL:assess',
            goLink: assistantGoLink('TOOL:assess'),
          }}
          link={assistantGoLink('TOOL:assess')}
        />
      </MemoryRouter>
    )

    const toolLink = screen.getByRole('link')
    expect(toolLink).toHaveAttribute('href', '/go/TOOL:assess')
    expect(toolLink).toHaveAttribute('data-source-tag', 'TOOL:assess')
    expect(toolLink.textContent).toBe(
      'Closest: Assessment: Risk Assessment (Tool · Risk Assessment)'
    )
    expect(toolLink.textContent).not.toContain('TOOL:')
    expect(toolLink.getAttribute('title')).not.toContain('TOOL:')
  })
})

describe('FM-2 corpus-leak guard', () => {
  it('detects all known editorial draft markers and internal source identifiers', () => {
    expect(
      detectCorpusLeakMarkers(
        'It does not frame this as five pillars, though -- it outputs a score.'
      )
    ).toEqual(['though --'])
    expect(detectCorpusLeakMarkers('Part A reads real listings (pciListingFixture.ts).')).toEqual([
      'pciListingFixture',
    ])
    expect(detectCorpusLeakMarkers('Rendered by HsmPqcIntroduction in the HSM module.')).toEqual([
      'HsmPqcIntroduction',
    ])
    expect(detectCorpusLeakMarkers('ML-KEM is standardized in NIST FIPS 203.')).toEqual([])
  })

  it('sanitizes leaked markers out of loaded chunks while keeping clean chunks untouched', () => {
    const cleanChunk: CorpusChunkLike = {
      id: 'clean-1',
      title: 'ML-KEM Overview',
      content: 'NIST FIPS 203 specifies ML-KEM for post-quantum key encapsulation.',
    }
    const dirtyChunks: CorpusChunkLike[] = [
      cleanChunk,
      {
        id: 'dirty-1',
        title: 'HsmPqcIntroduction',
        content:
          'It does not frame this as five pillars, though -- see pciListingFixture for details.',
      },
    ]

    const sanitized = sanitizeCorpusChunks(dirtyChunks)
    expect(sanitized[0]).toBe(cleanChunk)
    expect(detectCorpusLeakMarkers(sanitized[1].title ?? '')).toEqual([])
    expect(detectCorpusLeakMarkers(sanitized[1].content ?? '')).toEqual([])
    expect(sanitized[1].content).toContain('though —')
    expect(sanitizeCorpusText('HsmPqcIntroduction.tsx')).toBe('HSM PQC introduction')
  })

  it('ensures loaded rag-corpus.json chunks have zero leaked markers after runtime sanitization', () => {
    const corpusPath = path.resolve(process.cwd(), 'public/data/rag-corpus.json')
    const raw = JSON.parse(fs.readFileSync(corpusPath, 'utf-8')) as {
      chunks: CorpusChunkLike[]
    }
    expect(Array.isArray(raw.chunks)).toBe(true)
    expect(raw.chunks.length).toBeGreaterThan(0)

    const sanitized = sanitizeCorpusChunks(raw.chunks)
    const remaining: Array<{ id: string; markers: string[] }> = []
    for (const chunk of sanitized) {
      const markers = detectCorpusLeakMarkers(`${chunk.title ?? ''}\n${chunk.content ?? ''}`)
      if (markers.length > 0) {
        remaining.push({ id: chunk.id ?? 'unknown', markers })
      }
    }
    expect(remaining).toEqual([])

    // Strict RC gate: after L0 merges and rag-corpus.json is rebuilt, run with STRICT_CORPUS_LEAK_GUARD=1.
    if (process.env.STRICT_CORPUS_LEAK_GUARD === '1') {
      const rawLeaks: Array<{ id: string; markers: string[] }> = []
      for (const chunk of raw.chunks) {
        const markers = detectCorpusLeakMarkers(`${chunk.title ?? ''}\n${chunk.content ?? ''}`)
        if (markers.length > 0) {
          rawLeaks.push({ id: chunk.id ?? 'unknown', markers })
        }
      }
      expect(
        rawLeaks,
        `Raw rag-corpus.json still contains leaked markers (${CORPUS_LEAK_MARKERS.join(', ')})`
      ).toEqual([])
    }
  })
})
