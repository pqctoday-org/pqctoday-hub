// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import {
  CompletionLine,
  LearningFrame,
  ListPage,
  NextAction,
  NoticeLine,
  PageHeader,
  RecordList,
  ShapeSections,
  checkFirstScreen,
} from '@/components/grammar'

describe('evolution grammar parts (4 Dec 2026 decisions)', () => {
  it('PageHeader renders decision and takeaway and checkFirstScreen verifies them when required', () => {
    render(
      <MemoryRouter>
        <ListPage
          header={
            <PageHeader
              title="PQC Library"
              decision="Your decision: which standards to cite."
              takeaway="Cite final NIST FIPS 203, 204 and 205."
            />
          }
          main={<p>List</p>}
        />
      </MemoryRouter>
    )
    const root = screen.getByRole('heading', { name: 'PQC Library' }).closest('[data-page-shape]')!
    expect(checkFirstScreen(root, 'list', { requireDecision: true })).toEqual([])
    expect(screen.getByText('Your decision: which standards to cite.')).toHaveAttribute(
      'data-page-part',
      'decision'
    )
    expect(screen.getByText('Cite final NIST FIPS 203, 204 and 205.')).toHaveAttribute(
      'data-page-part',
      'takeaway'
    )
  })

  it('checkFirstScreen flags missing decision and takeaway when requireDecision is set', () => {
    render(
      <MemoryRouter>
        <ListPage header={<PageHeader title="PQC Library" />} main={<p>List</p>} />
      </MemoryRouter>
    )
    const root = screen.getByRole('heading', { name: 'PQC Library' }).closest('[data-page-shape]')!
    const breaches = checkFirstScreen(root, 'list', { requireDecision: true })
    expect(breaches).toHaveLength(2)
  })

  it('LearningFrame full flags empty fields as gaps rather than boilerplate; light toggles open', () => {
    render(
      <>
        <LearningFrame shows="Shows X" limits="   " withYourTools="Test Y" />
        <LearningFrame variant="light" establishes="Lists standards." doesNot="Prove compliance." />
      </>
    )
    expect(screen.getByText('Needs owner text')).toHaveAttribute('data-learning-frame-gap', 'true')
    const toggle = screen.getByRole('button', { name: /What this list establishes/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Lists standards.')).toBeInTheDocument()
    expect(screen.getByText('Prove compliance.')).toBeInTheDocument()
  })

  it('ShapeSections sorts ladder-tagged sections in stable ladder order', () => {
    render(
      <ShapeSections
        sections={[
          { id: 'd', level: 'details', title: 'Details row', content: <p>d</p> },
          { id: 'r', level: 'related', title: 'Related row', content: <p>r</p> },
          { id: 'e1', level: 'evidence', title: 'Evidence A', content: <p>e1</p> },
          { id: 'l', level: 'limits', title: 'Limits row', content: <p>l</p> },
          { id: 'e2', level: 'evidence', title: 'Evidence B', content: <p>e2</p> },
        ]}
      />
    )
    const titles = screen
      .getAllByRole('button')
      .map((btn) => btn.textContent?.replace(/^(Evidence|Limits|Related|Details)/, '').trim())
    expect(titles).toEqual(['Evidence A', 'Evidence B', 'Limits row', 'Related row', 'Details row'])
  })

  it('RecordRow with ladderOrder puts summary before metadata', () => {
    render(
      <RecordList
        title="Documents"
        rows={[{ id: 'LIB:1' }]}
        onOpen={() => {}}
        toRow={() => ({
          tag: 'LIB:1',
          title: 'FIPS 203',
          summary: 'Specifies ML-KEM.',
          meta: ['NIST', '13 Aug 2024'],
          ladderOrder: true,
        })}
      />
    )
    const summary = screen.getByText('Specifies ML-KEM.')
    const meta = screen.getByText('NIST · 13 Aug 2024')
    expect(summary.compareDocumentPosition(meta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('NextAction, CompletionLine and compact NoticeLine render accessibly', () => {
    render(
      <MemoryRouter>
        <NoticeLine compact text="Specific page note." />
        <NextAction
          hubStep={{ label: 'Open lesson', href: '/learn/pqc-101' }}
          ownToolsStep="Check your TLS config."
        />
        <CompletionLine text="Step done" progress="2 of 4" />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: 'Open lesson' })).toHaveAttribute(
      'href',
      '/learn/pqc-101'
    )
    expect(screen.getByRole('status')).toHaveTextContent('Step done')
    expect(screen.getByText('Specific page note.')).toBeInTheDocument()
  })

  it('NextAction own-tools text keeps a real width so it wraps below the button on phones', () => {
    render(
      <MemoryRouter>
        <NextAction
          hubStep={{ label: 'Open lesson', href: '/learn/pqc-101' }}
          ownToolsStep="Check your TLS config."
        />
      </MemoryRouter>
    )
    // jsdom has no layout, so this guards the class: a zero basis (flex-1) squeezed the text
    // into a ~60 px column beside the button at 390 px instead of wrapping it to its own line.
    const text = screen.getByText('With your own tools:').closest('p')
    expect(text?.className).not.toMatch(/(^|\s)flex-1(\s|$)/)
    expect(text?.className).toMatch(/flex-\[1_1_\d+rem\]/)
    // The link step's label must be able to wrap: no whitespace-nowrap left beside whitespace-normal.
    const link = screen.getByRole('link', { name: 'Open lesson' })
    expect(link.className).toMatch(/(^|\s)whitespace-normal(\s|$)/)
    expect(link.className).not.toMatch(/(^|\s)whitespace-nowrap(\s|$)/)
  })
})
