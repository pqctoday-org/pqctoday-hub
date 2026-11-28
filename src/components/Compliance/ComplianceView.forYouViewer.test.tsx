// SPDX-License-Identifier: AGPL-3.0-only
//
// For You opens a library document, a timeline event or a framework in the one record viewer (a
// threat in its own host, which is the same viewer): never a pop-up of its own. The record
// carries Copy link (its /go/ address) and Esc closes it.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { ComplianceView } from './ComplianceView'
import { usePersonaStore } from '@/store/usePersonaStore'
import { libraryData } from '@/data/libraryData'
import { timelineData } from '@/data/timelineData'
import type { TimelineEvent } from '@/types/timeline'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)

const refreshStub = vi.hoisted(() => ({
  value: {
    data: [] as never[],
    loading: false,
    error: null,
    lastUpdated: new Date('2026-02-17'),
    meta: null,
    refresh: () => undefined,
  },
}))
vi.mock('./services', () => ({ useComplianceRefresh: () => refreshStub.value }))
vi.mock('../../utils/analytics', () => ({
  logComplianceFilter: vi.fn(),
  logPreviewBannerShown: vi.fn(),
  logPreviewBannerDismissed: vi.fn(),
}))

const libItem = libraryData[0]!
const event = timelineData
  .flatMap((c) => c.bodies.flatMap((b) => b.events))
  .find((e) => e.eventId) as TimelineEvent

vi.mock('../applicability/ApplicabilityPanel', async () => {
  const { Button } = await import('@/components/ui/button')
  return {
    ApplicabilityPanel: ({
      onSelectLibrary,
      onSelectTimeline,
    }: {
      onSelectLibrary: (item: typeof libItem) => void
      onSelectTimeline: (ev: TimelineEvent) => void
    }) => (
      <>
        <Button type="button" onClick={() => onSelectLibrary(libItem)}>
          stub-open-library
        </Button>
        <Button type="button" onClick={() => onSelectTimeline(event)}>
          stub-open-timeline
        </Button>
      </>
    ),
  }
})

describe('For You opens its records in the one record viewer', () => {
  beforeEach(() => {
    window.localStorage.clear()
    usePersonaStore.setState({
      selectedPersona: null,
      selectedIndustries: [],
      selectedRegion: null,
    })
  })

  const renderForYou = () =>
    render(
      <MemoryRouter initialEntries={['/compliance?tab=for-you']}>
        <ComplianceView />
      </MemoryRouter>
    )

  it('a library document opens in the viewer, and Esc closes it', async () => {
    expect(event?.eventId, 'fixture: a timeline event with an id').toBeTruthy()
    renderForYou()
    fireEvent.click(screen.getByRole('button', { name: 'stub-open-library' }))
    const viewer = await screen.findByRole('complementary', { name: /^Record:/ })
    expect(viewer).toHaveTextContent(`LIB:${libItem.referenceId}`)
    // The Library's own viewer, with its trust section, not a thinner copy of it.
    expect(within(viewer).getByTestId('viewer-trust')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument()
    fireEvent.keyDown(viewer, { key: 'Escape' })
    expect(screen.queryByRole('complementary', { name: /^Record:/ })).toBeNull()
  }, 15000)

  it('a timeline event opens in the same viewer by its tag', async () => {
    renderForYou()
    fireEvent.click(screen.getByRole('button', { name: 'stub-open-timeline' }))
    const viewer = await screen.findByRole('complementary', { name: /^Record:/ })
    expect(viewer).toHaveTextContent(`TL:${event.eventId}`)
    expect(within(viewer).queryByTestId('viewer-trust')).not.toBeInTheDocument()
  }, 15000)
})
