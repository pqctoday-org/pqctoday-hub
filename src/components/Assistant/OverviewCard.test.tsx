// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { OverviewCard } from './OverviewCard'

describe('OverviewCard', () => {
  it('renders folded header and grounded bullets with source count', () => {
    render(
      <OverviewCard
        overview={{
          kind: 'deadlines',
          heading: 'Key EU PQC deadlines',
          subtitle: 'Chronological deadlines across 4 active EU compliance records',
          items: [
            {
              tag: 'CMP:EU-ROADMAP',
              title: 'EU PQC Roadmap',
              meta: '2026-12-31 · European Commission',
              detail: 'Member states publish national PQC transition roadmaps.',
              link: '/compliance',
              goLink: '/go/CMP:EU-ROADMAP',
            },
            {
              tag: 'CMP:DORA',
              title: 'DORA',
              meta: '2025 · EU',
              detail: 'Digital operational resilience requirements for financial entities.',
              link: '/compliance',
              goLink: '/go/CMP:DORA',
            },
          ],
        }}
      />
    )
    expect(screen.getByRole('region', { name: /At a glance: Key EU PQC deadlines/i })).toBeTruthy()
    expect(screen.getByText('Key EU PQC deadlines')).toBeTruthy()
    expect(screen.getByText('EU PQC Roadmap')).toBeTruthy()
    expect(screen.getByText(/Grounded in 2 Hub records/i)).toBeTruthy()
  })

  it('returns null when overview has no items', () => {
    const { container } = render(
      <OverviewCard
        overview={{
          kind: 'intent-summary',
          heading: 'Empty',
          subtitle: '',
          items: [],
        }}
      />
    )
    expect(container.firstChild).toBeNull()
  })
})
