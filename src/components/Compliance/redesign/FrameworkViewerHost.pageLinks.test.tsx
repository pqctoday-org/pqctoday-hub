// SPDX-License-Identifier: AGPL-3.0-only
//
// The pages a framework points at are listed in the viewer's detail slot: each listed timeline
// event title opens that event, and a Timeline link for a ref that resolves to one event opens
// that event (deep-link gap, 2 Oct 2026: titles were plain text and every chip linked the whole
// country). The concept graph opens from the viewer and never closes it.
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { Button } from '@/components/ui/button'
import { FrameworkViewerHost } from './FrameworkViewerHost'
import {
  complianceFrameworks,
  conceptIdForFramework,
  type ComplianceFramework,
} from '@/data/complianceData'
import { hasGraphEdges } from '@/utils/conceptXwalkGraph'
import { timelineData, timelineEventPageUrl, eventLinkKey } from '@/data/timelineData'
import { resolveTimelineRef } from '@/utils/timelineResolver'

vi.mock('./../FrameworkConceptGraph', () => ({
  FrameworkConceptGraph: () => (
    <div data-testid="graph-canvas">
      <Button type="button" aria-label="Zoom In" />
    </div>
  ),
}))
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))

const refs = timelineData.flatMap((c) => c.bodies.map((b) => `${c.countryName}:${b.name}`))
const multiRef = refs.find((r) => resolveTimelineRef(r).events.length > 1)!
const singleRef = refs.find((r) => resolveTimelineRef(r).events.length === 1)

function framework(overrides: Partial<ComplianceFramework>): ComplianceFramework {
  return {
    id: 'tl-framework',
    label: 'Timeline Link Framework',
    description: 'A framework used for testing.',
    industries: [],
    countries: [],
    requiresPQC: false,
    pqcRequirement: 'guidance',
    deadline: 'Ongoing',
    deadlinePhase: 'ongoing',
    notes: 'Some notes',
    enforcementBody: '',
    libraryRefs: [],
    timelineRefs: [],
    bodyType: 'compliance_framework',
    ...overrides,
  }
}

const show = (fw: ComplianceFramework, onClose = () => {}) =>
  render(
    <MemoryRouter>
      <FrameworkViewerHost framework={fw} pillar="comply" onClose={onClose} />
    </MemoryRouter>
  )

describe('FrameworkViewerHost page links', () => {
  it('links each listed timeline event title to that event', () => {
    expect(multiRef, 'fixture: no country:org with several events').toBeDefined()
    const resolved = resolveTimelineRef(multiRef)
    show(framework({ timelineRefs: [multiRef] }))
    for (const e of resolved.events.slice(0, 3)) {
      const link = screen.getAllByRole('link', { name: e.title })[0]
      expect(link).toHaveAttribute('href', timelineEventPageUrl(resolved.country, eventLinkKey(e)))
    }
  })

  it('a Timeline link for a several-event ref links the country', () => {
    const resolved = resolveTimelineRef(multiRef)
    show(framework({ timelineRefs: [multiRef] }))
    expect(screen.getByRole('link', { name: 'Timeline' })).toHaveAttribute(
      'href',
      timelineEventPageUrl(resolved.country)
    )
  })

  it('a Timeline link for a single-event ref opens that event', () => {
    expect(singleRef, 'fixture: no single-event country:org').toBeDefined()
    if (!singleRef) return
    const resolved = resolveTimelineRef(singleRef)
    show(framework({ timelineRefs: [singleRef] }))
    expect(screen.getByRole('link', { name: 'Timeline' })).toHaveAttribute(
      'href',
      timelineEventPageUrl(resolved.country, eventLinkKey(resolved.events[0]))
    )
  })

  it('lists the library documents the framework cites', () => {
    show(framework({ libraryRefs: ['FIPS 203', 'FIPS 204'] }))
    const list = screen.getByRole('region', { name: 'Related documents' })
    expect(within(list).getByRole('link', { name: 'FIPS 204' })).toHaveAttribute(
      'href',
      '/library?ref=FIPS%20204'
    )
    expect(screen.getByRole('link', { name: '2 refs' })).toBeInTheDocument()
  })
})

const withGraph = complianceFrameworks.find((fw) => {
  const id = conceptIdForFramework(fw)
  return id !== undefined && hasGraphEdges(id)
})

describe('FrameworkViewerHost with the concept graph open', () => {
  it('opening the graph, zooming it and closing it never closes the viewer', () => {
    expect(withGraph).toBeDefined()
    const onClose = vi.fn()
    show(withGraph!, onClose)
    const viewer = screen.getByRole('complementary', { name: /^Record:/ })
    fireEvent.click(within(viewer).getByRole('button', { name: 'Open concept graph' }))
    // The graph opens in place, as a closed section inside the viewer (no pop-up).
    expect(screen.queryByRole('dialog')).toBeNull()
    const toggle = within(viewer).getByRole('button', { name: /^Concept Graph/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveTextContent(withGraph!.label)
    const canvas = within(viewer).getByTestId('graph-canvas')
    fireEvent.click(canvas)
    fireEvent.doubleClick(canvas)
    fireEvent.click(within(canvas).getByRole('button', { name: 'Zoom In' }))
    fireEvent.wheel(canvas, { deltaY: -120, ctrlKey: true })
    fireEvent.click(toggle)
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.queryByTestId('graph-canvas')).toBeNull()
    expect(screen.getByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()
  })
})
