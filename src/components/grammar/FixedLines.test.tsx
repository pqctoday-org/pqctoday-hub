// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  clearDismissedNotices,
  DataSourceLine,
  EmptyState,
  Expander,
  NoticeLine,
  ProvenanceLine,
  provenanceText,
} from './FixedLines'
import { VERBS, verbIcon, verbLabel, type VerbKey } from './verbs'

describe('verb dictionary', () => {
  it('uses sentence case, never ALL CAPS, never an engine name', () => {
    for (const key of Object.keys(VERBS) as VerbKey[]) {
      const label =
        typeof VERBS[key].label === 'function' ? VERBS[key].label('x') : VERBS[key].label
      expect(label, key).not.toMatch(/^[A-Z][A-Z ]+$/)
      expect(label, key).not.toMatch(/Live WASM/i)
      expect(label.charAt(0), key).toBe(label.charAt(0).toUpperCase())
    }
  })
  it('has the words of handoff 2.3', () => {
    expect(verbLabel('open')).toBe('Open')
    expect(verbLabel('ask')).toBe('Ask Assistant')
    expect(verbLabel('copyLink')).toBe('Copy link')
    expect(verbLabel('showMore')).toBe('Show 25 more')
    expect(verbLabel('add', 'risk')).toBe('Add risk')
    expect(verbLabel('run', 'handshake')).toBe('Run handshake')
    expect(verbLabel('download')).toBe('Download ▾')
    expect(verbLabel('showPkcs11Calls')).toBe('Show PKCS#11 calls')
    expect(verbIcon('open')).toBeDefined()
    expect(verbIcon('tryIt')).toBeUndefined()
  })
})

describe('fixed lines', () => {
  afterEach(() => {
    clearDismissedNotices()
  })

  it('provenance line: reviewed with a date, or "Not yet reviewed"', () => {
    expect(provenanceText({ reviewed: true, draftedByAi: true, verified: '2026-08-11' })).toBe(
      '✓ Reviewed by PQC Today · verified 11 Aug 2026'
    )
    expect(provenanceText({ reviewed: true, verified: null })).toBe('Not yet reviewed')
    // A text reviewed as a whole, with no date kept for it.
    expect(provenanceText({ reviewed: true, draftedByAi: true, dateless: true })).toBe(
      '✓ Reviewed by PQC Today'
    )
    expect(provenanceText({ reviewed: true, dateless: true })).toBe('✓ Reviewed')
    expect(provenanceText({ reviewed: false, draftedByAi: true, dateless: true })).toBe(
      'Not yet reviewed'
    )
    expect(
      provenanceText({ reviewed: true, draftedByAi: true, dateless: true, verified: '2026-08-11' })
    ).toBe('✓ Reviewed by PQC Today · verified 11 Aug 2026')
    render(<ProvenanceLine reviewed verified="2026-08-11" sourceHref="https://example.org" />)
    expect(screen.getByRole('link', { name: 'Source ›' })).toBeInTheDocument()
  })
  it('notice line is one line with More', () => {
    const onMore = vi.fn()
    render(<NoticeLine notA="legal advice" onMore={onMore} />)
    expect(
      screen.getByText(/About this content: educational — not legal advice\./)
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'More ›' }))
    expect(onMore).toHaveBeenCalled()
  })
  it('notice line is dismissible by default and persists dismissal across remounts', () => {
    const { unmount } = render(<NoticeLine notA="legal advice" />)
    expect(
      screen.getByText(/About this content: educational — not legal advice\./)
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Hide notice' }))
    expect(screen.queryByText(/About this content: educational — not legal advice\./)).toBeNull()
    unmount()

    // Remounting the same notice stays dismissed from localStorage
    render(<NoticeLine notA="legal advice" />)
    expect(screen.queryByText(/About this content: educational — not legal advice\./)).toBeNull()

    // A distinct notice is unaffected
    render(<NoticeLine notA="a certification" />)
    expect(
      screen.getByText(/About this content: educational — not a certification\./)
    ).toBeInTheDocument()
  })
  it('notice line supports explicit dismissKey and dismissible={false}', () => {
    const { unmount } = render(<NoticeLine text="Custom note." dismissKey="custom-key-1" />)
    fireEvent.click(screen.getByRole('button', { name: 'Hide notice' }))
    expect(screen.queryByText('Custom note.')).toBeNull()
    unmount()

    render(<NoticeLine text="Custom note." dismissKey="custom-key-1" />)
    expect(screen.queryByText('Custom note.')).toBeNull()

    render(<NoticeLine text="Pinned note." dismissible={false} />)
    expect(screen.getByText('Pinned note.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hide notice' })).toBeNull()
  })
  it('notice line calls onDismiss once after the reader dismisses it, and not before', () => {
    const onDismiss = vi.fn()
    render(<NoticeLine text="Release note." dismissKey="release-key-1" onDismiss={onDismiss} />)
    expect(onDismiss).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Hide notice' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Release note.')).toBeNull()
  })
  it('notice line dismissal is per page, keyless notices are not dismissible, focus goes to main', () => {
    window.history.pushState({}, '', '/business/tools/program-charter')
    const main = document.createElement('div')
    main.id = 'main-content'
    document.body.appendChild(main)
    const { unmount } = render(<NoticeLine notA="a compliance verdict" />)
    fireEvent.click(screen.getByRole('button', { name: 'Hide notice' }))
    expect(screen.queryByText(/not a compliance verdict\./)).toBeNull()
    expect(document.activeElement).toBe(main)
    unmount()

    // The same notice on another tool's page is still shown.
    window.history.pushState({}, '', '/business/tools/skills-team-plan')
    const view = render(<NoticeLine notA="a compliance verdict" />)
    expect(screen.getByText(/not a compliance verdict\./)).toBeInTheDocument()
    view.unmount()

    // A JSX notice with no key cannot be remembered, so it offers no dismiss button.
    render(<NoticeLine text={<span>Rich note.</span>} />)
    expect(screen.getByText('Rich note.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hide notice' })).toBeNull()
    main.remove()
    window.history.pushState({}, '', '/')
  })
  it('empty state: No x yet, why, one action', () => {
    const onClick = vi.fn()
    render(
      <EmptyState
        thing="linked records"
        reason="not-recorded"
        action={{ label: 'Suggest a record', onClick }}
      />
    )
    expect(screen.getByText('No linked records yet.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Suggest a record' }))
    expect(onClick).toHaveBeenCalled()
  })
  it('expander is closed by default and toggles on the whole row', () => {
    render(
      <Expander title="Details">
        <p>Body</p>
      </Expander>
    )
    const b = screen.getByRole('button', { name: /Details/ })
    expect(b).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(b)
    expect(b).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Body')).toBeVisible()
  })
  it('data source line uses the shared date form', () => {
    render(<DataSourceLine name="quiz" updated="2026-11-22" />)
    expect(screen.getByText('Data source: quiz · updated 22 Nov 2026')).toBeInTheDocument()
  })

  it('expander panel takes the id, role and name the toggle controls', () => {
    for (const compact of [false, true]) {
      const { unmount } = render(
        <Expander
          title="Show log"
          compact={compact}
          defaultOpen
          panelProps={{ id: 'log-panel', role: 'region', 'aria-label': 'Playground log' }}
        >
          <p>entries</p>
        </Expander>
      )
      const toggle = screen.getByRole('button', { name: 'Show log' })
      const region = screen.getByRole('region', { name: 'Playground log' })
      expect(region).toHaveAttribute('id', 'log-panel')
      expect(toggle).toHaveAttribute('aria-controls', 'log-panel')
      expect(region).toHaveTextContent('entries')
      unmount()
    }
  })
})
