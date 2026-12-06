// SPDX-License-Identifier: AGPL-3.0-only
/**
 * W3-1 / W3-2 (audit 2026-08-10): a tool opened directly at
 * /business/tools/:id showed no standards provenance and no hub resources.
 * The registry has carried a validated cswp39SectionRef for all 37 tools the
 * whole time, and RecommendedResourcesPanel existed — both were only ever
 * rendered on the Command Center.
 */
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter, Routes, Route } from 'react-router'
import { BusinessToolRoute } from './BusinessToolRoute'
import { BUSINESS_TOOLS } from './businessToolsRegistry'

vi.mock('@/utils/analytics', () => ({ logBusinessToolOpen: vi.fn() }))

function renderTool(id: string) {
  return render(
    <MemoryRouter initialEntries={[`/business/tools/${id}`]}>
      <Routes>
        <Route path="/business/tools/:toolId" element={<BusinessToolRoute />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('BusinessToolRoute — provenance and resources', () => {
  it('renders the tool’s CSWP.39 section reference', () => {
    const tool = BUSINESS_TOOLS.find((t) => t.id === 'policy-generator')!
    renderTool(tool.id)
    expect(screen.getByText(tool.cswp39SectionRef)).toBeInTheDocument()
  })

  it('renders the worked example when the registry carries one (Wave C, 2026-09-18)', () => {
    const tool = BUSINESS_TOOLS.find((t) => t.id === 'raci-builder')!
    expect(tool.workedExample).toBeTruthy()
    renderTool(tool.id)
    // Decision 101: the worked example sits in the closed "About this tool" section.
    fireEvent.click(screen.getByRole('button', { name: /About this tool/ }))
    expect(screen.getByText(/Worked example:/)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(tool.workedExample!.slice(0, 40)))).toBeInTheDocument()
  })

  it('omits the worked-example line for a tool without one', () => {
    const tool = BUSINESS_TOOLS.find((t) => !t.workedExample)
    if (!tool) return // every tool has one — nothing to assert
    renderTool(tool.id)
    expect(screen.queryByText(/Worked example:/)).not.toBeInTheDocument()
  })

  it('renders the recommended-resources panel with in-app hub links', () => {
    renderTool('policy-generator')
    fireEvent.click(screen.getByRole('button', { name: /Recommended resources/i }))
    expect(screen.getByText('Examples in this app')).toBeInTheDocument()
  })

  it('resolves a step for every tool’s zone, so no tool renders a bare page', () => {
    // Guards the zone -> step resolution for all 37 tools at once.
    for (const tool of BUSINESS_TOOLS) {
      const { unmount } = renderTool(tool.id)
      expect(
        screen.getByRole('button', { name: /Recommended resources/i }),
        `${tool.id} (zone ${tool.cswp39Zone}) rendered no resources panel`
      ).toBeInTheDocument()
      unmount()
    }
  })

  it('is the tool shape: the slots in the frame order, then the named closed sections', () => {
    renderTool('roi-calculator')
    // eslint-disable-next-line testing-library/no-node-access -- the shape's markers are the contract under test
    const slots = Array.from(document.querySelectorAll('[data-tool-slot]')).map((e) =>
      e.getAttribute('data-tool-slot')
    )
    expect(document.querySelector('[data-page-shape="tool"]')).not.toBeNull()
    // Header, notice band, brief, then the tool (T7), Check yourself and the next row.
    expect(slots.slice(0, 3)).toEqual(['T1', 'B', 'T2'])
    expect(slots.indexOf('T7')).toBeGreaterThan(slots.indexOf('T2'))
    expect(slots.indexOf('T11')).toBeGreaterThan(slots.indexOf('T10'))
    // eslint-disable-next-line testing-library/no-node-access -- the sections' markers are the contract under test
    const sections = Array.from(document.querySelectorAll('[data-closed-section]')).map((e) =>
      e.getAttribute('data-closed-section')
    )
    expect(sections).toEqual([
      'practice-exercise',
      'production-tool-capabilities',
      'recommended-resources',
      'related-content',
      'about-this-tool',
    ])
  })

  it('puts the one level-one heading with the Output kind beside it, and a breadcrumb above', () => {
    renderTool('roi-calculator')
    expect(screen.getByRole('heading', { level: 1, name: 'ROI Calculator' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByText('Scenario model')).toBeInTheDocument()
  })

  it('ends with three next cards: the next step, the Hub source and a tool of the same phase', () => {
    renderTool('roi-calculator')
    expect(screen.getByText('Next step')).toBeInTheDocument()
    expect(screen.getByText(/CSWP\.39 §5 in the Library/)).toBeInTheDocument()
  })

  it('suppresses the duplicate inner heading when a tool renders inside BusinessToolRoute', async () => {
    renderTool('program-charter')
    expect(screen.getByRole('heading', { level: 1, name: 'Program Charter' })).toBeInTheDocument()
    await screen.findByText(/Gate G0:/i, {}, { timeout: 5000 })
    // The inner title stays for the heading order (h1, then h2, then h3) but is visually hidden,
    // and the one-line summary that repeats the page header is hidden.
    const h2 = screen.getByRole('heading', { level: 2, name: 'Program Charter' })
    expect(h2).toHaveClass('sr-only')
    expect(screen.getByText(/Phase 0 — Executive Mandate\. Record sponsor sign-off/)).toHaveClass(
      'hidden'
    )
  })

  it('keeps a tool’s caveats and citations visible when the repeated title is hidden', async () => {
    const { unmount } = renderTool('accelerated-execution-profile')
    // Audit 2026-08-10 W5: two of the five triggers are this tool's additions.
    expect(
      await screen.findByText(
        /are this tool.s additions, not the framework.s/,
        {},
        { timeout: 5000 }
      )
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Accelerated Execution Profile' })
    ).toHaveClass('sr-only')
    unmount()
    renderTool('refresh-cycle-alignment')
    expect(
      await screen.findByText(/NIST CSWP 39-upd1 §5 names this directly/, {}, { timeout: 5000 })
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Read §5' })).toBeVisible()
  })
})
