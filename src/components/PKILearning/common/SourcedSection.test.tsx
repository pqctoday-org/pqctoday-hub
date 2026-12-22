// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { LearnReader } from './LearnReader'
import { SourcedSectionPanel } from './SourcedSection'
import { formatInlineCitationLabel } from './inlineCitationFormat'
import { BUILDING_BLOCKS_SECTION } from '../modules/Module1-Introduction/data/buildingBlocksSection'

describe('SourcedSection inline footnote citations in LearnReader (P2-3)', () => {
  it('formats federal standards, RFCs, executive orders, and advisories into compact inline badges', () => {
    expect(
      formatInlineCitationLabel(
        'NIST-SP-800-175B',
        'Guideline for Using Cryptographic Standards in the Federal Government: Cryptographic Mechanisms, 2020-03',
        'Section 3.2 Symmetric-Key Algorithms, PDF page 30'
      )
    ).toBe('NIST SP 800-175B §3.2')

    expect(
      formatInlineCitationLabel(
        'FIPS 203',
        'Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM), 2024-08',
        'Announcement Section 3 Explanation, PDF page 4'
      )
    ).toBe('FIPS 203 §3')

    expect(
      formatInlineCitationLabel(
        'FIPS 186-5',
        'Digital Signature Standard (DSS), 2023-02',
        'Abstract, PDF page 3'
      )
    ).toBe('FIPS 186-5 · Abstract')

    expect(
      formatInlineCitationLabel(
        'EO-2026-06-22-Securing-the-Nation',
        'Executive Order 14412, Securing the Nation Against Advanced Cryptographic Attacks, 2026-06',
        'Paragraph directing OMB guidance to agencies, items (ii) and (iii)'
      )
    ).toBe('EO 14412')

    expect(
      formatInlineCitationLabel(
        'Immediate-Actions-to-Push-Toward-Post-Quantum',
        'Immediate Actions to Push Toward Post-Quantum, PP-26-4956, Ver 1.0, 2026-12',
        'Action 1, page 1'
      )
    ).toBe('NSA PP-26-4956 · Action 1')
  })

  it('renders PQC 101 Building Blocks with inline citation pills and a collapsible full-citation expander', () => {
    render(
      <MemoryRouter>
        <LearnReader moduleId="pqc-101">
          <SourcedSectionPanel section={BUILDING_BLOCKS_SECTION} />
        </LearnReader>
      </MemoryRouter>
    )

    const firstBadge = screen.getByRole('link', {
      name: /Section 1\.5 Terms and Definitions, PDF page 13/,
    })
    expect(firstBadge).toHaveTextContent('NIST SP 800-175B §1.5')
    expect(firstBadge).toHaveAttribute('href', '/library?ref=NIST-SP-800-175B')

    const fips203Badge = screen.getByRole('link', {
      name: /Module-Lattice-Based Key-Encapsulation Mechanism Standard \(ML-KEM\), 2024-08/,
    })
    expect(fips203Badge).toHaveTextContent('FIPS 203 §3')

    const sourcesToggle = screen.getByRole('button', {
      name: /^Sources cited in this section \(\d+\)/,
    })
    expect(sourcesToggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(sourcesToggle)
    expect(sourcesToggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Section 1\.5 Terms and Definitions, PDF page 13/)).toBeVisible()
  })
})
