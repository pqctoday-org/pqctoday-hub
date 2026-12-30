// SPDX-License-Identifier: AGPL-3.0-only
// An older timeline record links to the newer record that updates it, and the newer one links back.
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { timelineData } from '@/data/timelineData'
import { TimelineSuccessionLinks } from './TimelineRecordFacts'
import { timelineViewerExtra } from './timelineViewerExtra'

const events = (timelineData ?? []).flatMap((c) => c.bodies.flatMap((b) => b.events))
const byId = new Map(events.map((e) => [e.eventId, e]))
const updated = events.filter((e) => (e.updatedBy?.length ?? 0) > 0)

function renderDetail(key: string) {
  const extra = timelineViewerExtra({ id: `TL:${key}` } as KnowledgeRecord)
  return render(<MemoryRouter>{extra?.detail}</MemoryRouter>)
}

describe('timeline succession links', () => {
  it('every updated_by id is another record on the public timeline', () => {
    expect(updated.length).toBeGreaterThan(0)
    for (const e of updated) {
      for (const id of e.updatedBy ?? []) {
        expect(id).not.toBe(e.eventId)
        expect(byId.has(id), `${e.eventId} -> ${id}`).toBe(true)
      }
    }
  })

  it('links the older record to the newer one, and back', () => {
    const older = updated[0]
    const newer = byId.get(older.updatedBy![0])!
    const { unmount } = renderDetail(older.eventId!)
    const down = within(screen.getByTestId('timeline-succession-links'))
    expect(down.getByText('Updated by')).toBeInTheDocument()
    expect(down.getByRole('link', { name: new RegExp(newer.title.slice(0, 20)) })).toHaveAttribute(
      'href',
      expect.stringContaining(encodeURIComponent(newer.eventId!))
    )
    unmount()
    renderDetail(newer.eventId!)
    const up = within(screen.getByTestId('timeline-succession-links'))
    expect(up.getByText('Updates')).toBeInTheDocument()
    expect(up.getAllByRole('link').length).toBeGreaterThan(0)
  })

  it('shows nothing for an id that is not on the timeline', () => {
    const { container } = render(
      <MemoryRouter>
        <TimelineSuccessionLinks event={{ eventId: 'none', updatedBy: ['not-a-record'] }} />
      </MemoryRouter>
    )
    expect(container).toBeEmptyDOMElement()
  })
})
