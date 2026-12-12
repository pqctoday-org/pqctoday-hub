// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { render, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { TimelineEventViewer } from './TimelineEventViewer'
import { timelineViewerExtra } from './timelineViewerExtra'
import { eventLinkKey, timelineData } from '@/data/timelineData'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import type { TimelineEvent } from '@/types/timeline'

function makeEvent(overrides: Partial<TimelineEvent> = {}): TimelineEvent {
  return {
    type: 'Phase',
    startYear: 2026,
    endYear: 2030,
    title: 'Synthetic Timeline Milestone',
    description: 'Official migration deadline for test verification.',
    sourceUrl: 'https://csrc.nist.gov/pubs/ir/8547/ipd',
    sourceDate: '2026-01-15',
    phase: 'Deadline',
    countryName: 'United States',
    flagCode: 'US',
    orgName: 'NIST',
    orgFullName: 'National Institute of Standards and Technology',
    orgLogoUrl: '',
    entityType: 'government',
    ...overrides,
  }
}

describe('TimelineEventViewer: official document link leads the actions', () => {
  it('leads with Open official document before Copy link and opens in a new tab', () => {
    const event = makeEvent()
    render(
      <MemoryRouter>
        <TimelineEventViewer event={event} onClose={vi.fn()} />
      </MemoryRouter>
    )
    const actions = document.querySelector('[data-slot="V9"]') as HTMLElement
    const link = within(actions).getByRole('link', {
      name: /^Open official document ?\(opens in a new tab\)$/,
    })
    const copy = within(actions).getByRole('button', { name: /Copy link/i })
    expect(actions.firstElementChild).toBe(link)
    expect(Boolean(link.compareDocumentPosition(copy) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(
      true
    )
    expect(link).toHaveAttribute('href', event.sourceUrl)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(copy.className).not.toContain('bg-primary')
  })

  it('keeps Copy link first and primary when the event has no sourceUrl', () => {
    render(
      <MemoryRouter>
        <TimelineEventViewer event={makeEvent({ sourceUrl: '' })} onClose={vi.fn()} />
      </MemoryRouter>
    )
    const actions = document.querySelector('[data-slot="V9"]') as HTMLElement
    expect(within(actions).queryByRole('link')).toBeNull()
    const copy = within(actions).getByRole('button', { name: /Copy link/i })
    expect(actions.firstElementChild).toBe(copy)
    expect(copy.className).toContain('bg-primary')
  })

  it('provides openSource via timelineViewerExtra for KnowledgeRecordViewer callers on TimelineView', () => {
    const sourced = (timelineData ?? [])
      .flatMap((c) => c.bodies.flatMap((b) => b.events))
      .find((e) => Boolean(e.sourceUrl?.trim()))
    expect(sourced).toBeDefined()
    const extra = timelineViewerExtra({
      id: `TL:${eventLinkKey(sourced!)}`,
      type: 'timeline',
      label: sourced!.title,
      link: '/timeline',
      extract: sourced!.description,
    } as KnowledgeRecord)
    expect(extra?.openSource).toEqual({
      href: sourced!.sourceUrl!.trim(),
      label: 'Open official document',
    })
  })
})
