// SPDX-License-Identifier: AGPL-3.0-only
// View-level check: every framework the Architect For You view renders, by region and in
// order, is a row the For You export lists for that persona, and nothing else is rendered.
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { complianceFrameworks, type ComplianceFramework } from '@/data/complianceData'
import { TIER_META, type ApplicabilityResult } from '@/utils/applicabilityEngine'
import { ArchitectStandardsView } from './ArchitectStandardsView'
import { forYouViewRows } from './forYouSelection'

const hook = vi.hoisted(() => ({
  results: [] as ApplicabilityResult<ComplianceFramework>[],
}))

vi.mock('../../../hooks/useApplicabilityWithPaths', () => ({
  useApplicabilityWithPaths: () => ({
    profile: { industry: 'Finance & Banking', country: 'Germany', region: 'eu' as const },
    isEmpty: false,
    frameworks: hook.results,
    library: [],
    threats: [],
    timeline: [],
    derivedFrameworks: [],
    droppedCounts: {
      frameworks: { mandatory: 0, recognized: 0, 'cross-border': 0, advisory: 0, informational: 0 },
      library: { mandatory: 0, recognized: 0, 'cross-border': 0, advisory: 0, informational: 0 },
      threats: { mandatory: 0, recognized: 0, 'cross-border': 0, advisory: 0, informational: 0 },
      timeline: { mandatory: 0, recognized: 0, 'cross-border': 0, advisory: 0, informational: 0 },
    },
    lens: { sections: [], tierCaps: {}, framing: '' },
    allFrameworks: [],
  }),
}))

beforeAll(() => {
  const active = complianceFrameworks.filter((f) => f.status !== 'deprecated')
  const tiers = ['mandatory', 'recognized', 'cross-border', 'advisory'] as const
  hook.results = active.slice(0, 60).map((item, i) => ({
    item,
    tier: tiers[i % 4],
    reason: `reason ${i}`,
  }))
})

// The title the view gives each framework's button: its label, plus its tier when the tier is known.
function titleFor(label: string, tier: string | undefined): string {
  const meta = tier ? TIER_META[tier as keyof typeof TIER_META] : undefined
  return meta ? `${label} — ${meta.label}: ${meta.description}` : label
}

describe('Architect For You: the view and the export list the same rows', () => {
  it('renders exactly the export rows, region by region and in order', () => {
    render(
      <MemoryRouter>
        <ArchitectStandardsView />
      </MemoryRouter>
    )
    const exported = forYouViewRows('architect', hook.results, [])
    expect(exported.length).toBeGreaterThan(0)

    const expected = exported.map((r) => `${r.section}|${titleFor(r.label, r.tier)}`)

    // Every framework row the view renders, with its region, in document order. A region's list
    // is a block titled with the region; its rows are the Open buttons inside it.
    const rendered: string[] = []
    const jurisdiction = screen
      .getByRole('heading', { name: 'Jurisdiction map' })
      .closest('section')
    for (const section of Array.from(jurisdiction?.querySelectorAll('section') ?? [])) {
      const region = section.querySelector('h3, h4')?.textContent ?? ''
      for (const row of Array.from(section.querySelectorAll('[data-record-tag]'))) {
        rendered.push(`${region}|${row.getAttribute('title') ?? ''}`)
      }
    }
    expect(rendered).toEqual(expected)
  })
})
