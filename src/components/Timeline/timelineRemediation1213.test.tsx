// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { timelineData, transformToGanttData } from '@/data/timelineData'
import { filterGanttView, eventsInView } from '@/data/timelineViewFilter'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { usePersonaStore } from '@/store/usePersonaStore'
import { TimelineView } from './TimelineView'
import { timelineViewerExtra } from './timelineViewerExtra'
import { timelineRecordSharePath } from './TimelineRecordFacts'
import { TimelineExecutiveDeadline } from './TimelineExecutiveDeadline'
import { WhenDoesThisReachMe } from './WhenDoesThisReachMe'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'

const ALL_EVENTS = timelineData.flatMap((c) => c.bodies.flatMap((b) => b.events))

describe('Timeline remediation 1213: integration, viewer parity & visual grammar', () => {
  beforeEach(() => {
    usePersonaStore.setState({ selectedPersona: null, selectedRegion: 'global' })
  })

  it('parses industries and moduleIds from CSV and validates every moduleId against LEARN_MODULE_BY_ID', () => {
    const withIndustries = ALL_EVENTS.filter((e) => (e.industries?.length ?? 0) > 0)
    const withModules = ALL_EVENTS.filter((e) => (e.moduleIds?.length ?? 0) > 0)
    expect(withIndustries.length).toBeGreaterThan(100)
    expect(withModules.length).toBeGreaterThan(100)

    const unknownModules = new Set<string>()
    for (const e of withModules) {
      for (const id of e.moduleIds ?? []) {
        if (!(id in LEARN_MODULE_BY_ID)) unknownModules.add(id)
      }
    }
    expect([...unknownModules]).toEqual([])
  })

  it('filters Gantt lanes by industry via filterGanttView', () => {
    const lanes = transformToGanttData(timelineData)
    const filtered = filterGanttView(lanes, { industry: 'Finance & Banking' })
    const matchedEvents = eventsInView(filtered)
    expect(matchedEvents.length).toBeGreaterThan(0)
    expect(matchedEvents.every((e) => e.industries?.includes('Finance & Banking'))).toBe(true)
  })

  it('enables the Industry lens on /timeline and reflects ?industry= in active filters', () => {
    render(
      <MemoryRouter initialEntries={['/timeline?industry=Finance+%26+Banking']}>
        <TimelineView />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: 'Industry' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Industry: Finance & Banking' })).toBeInTheDocument()
  })

  it('defaults sort to roleRelevance when a persona is active (R-Sort)', () => {
    usePersonaStore.setState({ selectedPersona: 'executive', selectedRegion: 'global' })
    render(
      <MemoryRouter initialEntries={['/timeline']}>
        <TimelineView />
      </MemoryRouter>
    )
    const sortControl = screen.getByLabelText(/Sort/i)
    expect(sortControl).toHaveTextContent(/Most relevant to Executive/i)
  })

  it('shows an inline DeepLinkNotice for an unknown ?country= instead of a pop-up toast', () => {
    render(
      <MemoryRouter initialEntries={['/timeline?country=Atlantis']}>
        <TimelineView />
      </MemoryRouter>
    )
    expect(screen.getByText(/Country "Atlantis" not found — showing All\./)).toBeInTheDocument()
  })

  it('renders clickable compliance links, Learn module links, and curated bindingForce chips in timelineViewerExtra', () => {
    const event = ALL_EVENTS.find(
      (e) =>
        e.eventId &&
        e.bindingForce &&
        (e.moduleIds?.length ?? 0) > 0 &&
        (e.complianceRefs?.length ?? 0) > 0
    )
    expect(event).toBeDefined()
    const rec = { id: `TL:${event!.eventId}` } as KnowledgeRecord
    const extra = timelineViewerExtra(rec)
    expect(extra).toBeDefined()
    expect(extra?.chips?.length).toBeGreaterThan(0)

    render(<MemoryRouter>{extra?.detail}</MemoryRouter>)
    const learnLinks = within(screen.getByTestId('timeline-learn-links')).getAllByRole('link')
    expect(learnLinks[0]).toHaveAttribute('href', expect.stringMatching(/^\/learn\//))
    const complianceLinks = within(screen.getByTestId('timeline-compliance-links')).getAllByRole(
      'link'
    )
    expect(complianceLinks[0]).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/compliance\?framework=/)
    )
  })

  it('builds canonical ?open=TL:... share paths', () => {
    const path = timelineRecordSharePath('united-states-nist-nist-ir-8547-final-published')
    expect(path).toBe('/timeline?open=TL%3Aunited-states-nist-nist-ir-8547-final-published')
  })

  it('uses accurate spatial wording ("above") in TimelineExecutiveDeadline and WhenDoesThisReachMe and hides duplicate bare title', () => {
    const lanes = transformToGanttData(timelineData)
    const { container: execContainer } = render(
      <MemoryRouter>
        <TimelineExecutiveDeadline bare ganttData={lanes} regionFilter="All" regionLabel="All" />
      </MemoryRouter>
    )
    expect(execContainer.textContent).not.toContain(
      'Nearest confirmed-binding milestone in this view'
    )
    expect(execContainer.textContent).not.toContain('colored bars below')

    const { container: reachContainer } = render(
      <MemoryRouter>
        <WhenDoesThisReachMe bare data={lanes} countryName="United States" />
      </MemoryRouter>
    )
    expect(reachContainer.textContent).toContain('The full chart above compares every country')
    expect(reachContainer.textContent).not.toContain('The full chart below')
  })
})
