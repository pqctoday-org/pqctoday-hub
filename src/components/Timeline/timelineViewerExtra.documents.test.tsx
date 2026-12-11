// SPDX-License-Identifier: AGPL-3.0-only
// The /timeline page's own record viewer shows the documents a record points to, as the chart
// and table pop-ups do (4.239: the page's viewer had no document links).
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { eventLinkKey, findTimelineEvent, timelineData } from '@/data/timelineData'
import { timelineLibraryLinks } from '@/data/timelineEnrichmentData'
import { timelineViewerExtra } from './timelineViewerExtra'

const record = (key: string) => ({ id: `TL:${key}` }) as KnowledgeRecord

function renderDetail(key: string) {
  const extra = timelineViewerExtra(record(key))
  expect(extra).toBeDefined()
  return render(<MemoryRouter>{extra?.detail}</MemoryRouter>)
}

describe('/timeline record viewer: document links', () => {
  it('links a record to the Library document it names', () => {
    const key = 'canada-ised-pqc-best-practices-published'
    const event = findTimelineEvent(timelineData ?? [], key)
    expect(event?.libraryRefs).toContain('CA-CFDIR-Quantum-Readiness-2023')
    renderDetail(key)
    expect(screen.getByTestId('timeline-document-links')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /CA-CFDIR-Quantum-Readiness-2023/ })).toHaveAttribute(
      'href',
      '/library?ref=CA-CFDIR-Quantum-Readiness-2023'
    )
  })

  it('every record that names a document shows a link for each one', () => {
    let checked = 0
    const events = (timelineData ?? []).flatMap((c) => c.bodies.flatMap((b) => b.events))
    for (const event of events) {
      const links = timelineLibraryLinks(event)
      if (links.length === 0) continue
      const { unmount } = renderDetail(eventLinkKey(event))
      const shown = screen.getAllByRole('link').map((a) => a.textContent?.trim())
      for (const l of links) expect(shown).toContain(l.referenceId)
      unmount()
      checked++
    }
    expect(checked).toBeGreaterThan(50)
  })

  it('adds nothing to a record that names no document', () => {
    const key = 'australia-asd-ism-december-2024-update'
    const event = findTimelineEvent(timelineData ?? [], key)
    expect(event && timelineLibraryLinks(event)).toEqual([])
    const extra = timelineViewerExtra(record(key))
    render(<MemoryRouter>{extra?.detail}</MemoryRouter>)
    expect(screen.queryByTestId('timeline-document-links')).toBeNull()
  })
})
