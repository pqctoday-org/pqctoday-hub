// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { LearnReader } from './LearnReader'
import { InlineCitationBadge, SourcedSectionPanel } from './SourcedSection'
import { formatInlineCitationLabel } from './inlineCitationFormat'
import { BUILDING_BLOCKS_SECTION } from '../modules/Module1-Introduction/data/buildingBlocksSection'

describe('SourcedSection inline footnote citations in LearnReader (P2-3)', () => {
  it('formats federal standards, RFCs, dotted tables, multi-locators, annexes, and articles without lossy truncation', () => {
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
        'Table 3.3 Parameter Set Sizes, PDF page 48'
      )
    ).toBe('FIPS 203 · Table 3.3')

    expect(
      formatInlineCitationLabel(
        'FIPS 204',
        'Module-Lattice-Based Digital Signature Standard, 2024-08',
        'Section 4.2.1; Appendix D.2 Use Case 2, PDF pages 65-66'
      )
    ).toBe('FIPS 204 §4.2.1, App. D.2')

    expect(
      formatInlineCitationLabel(
        'NIST-SP-800-204D',
        'Strategies for the Integration of Software Supply Chain Security, 2024',
        '6.1.5.1 and 6.1.5.2'
      )
    ).toBe('NIST SP 800-204D §6.1.5.1–6.1.5.2')

    expect(
      formatInlineCitationLabel(
        'OMB-M-23-02',
        'Migrating to Post-Quantum Cryptography, 2022-11',
        'Section II.A (Requirements), PDF page 2'
      )
    ).toBe('OMB M-23-02 §II.A')

    expect(
      formatInlineCitationLabel(
        'NIS2-DIRECTIVE-2022-2555',
        'Directive (EU) 2022/2555 (NIS2), 2022-12',
        'Article 24(1) Obligations of open-source software stewards, PDF page 45'
      )
    ).toBe('NIS2 DIRECTIVE 2022 2555 · Art. 24(1)')

    expect(
      formatInlineCitationLabel(
        'EO-2026-06-22-Securing-the-Nation',
        'Executive Order 14412, Securing the Nation Against Advanced Cryptographic Attacks, 2026-06',
        'Paragraph directing OMB guidance to agencies, items (ii) and (iii)'
      )
    ).toBe('EO 14412 · items (ii) and (iii)')

    expect(
      formatInlineCitationLabel(
        'Immediate-Actions-to-Push-Toward-Post-Quantum',
        'Immediate Actions to Push Toward Post-Quantum, PP-26-4956, Ver 1.0, 2026-12',
        'Action 2, page 2, and Action 6, page 4'
      )
    ).toBe('NSA PP-26-4956 · Action 2, Action 6')

    expect(formatInlineCitationLabel('', '', '')).toBe('Source')
  })

  it('satisfies WCAG 2.5.3 Label-in-Name, exposes hover title, guards empty labels, and numbers footnotes', () => {
    render(
      <MemoryRouter>
        <LearnReader moduleId="pqc-101">
          <SourcedSectionPanel section={BUILDING_BLOCKS_SECTION} />
        </LearnReader>
      </MemoryRouter>
    )

    const firstBadge = screen.getByRole('link', {
      name: /^\[1\] NIST SP 800-175B §1\.5 — Source:/,
    })
    expect(firstBadge).toHaveTextContent('[1] NIST SP 800-175B §1.5')
    expect(firstBadge).toHaveAttribute('href', '/library?ref=NIST-SP-800-175B')
    expect(firstBadge).toHaveAttribute(
      'title',
      expect.stringContaining('Section 1.5 Terms and Definitions, PDF page 13')
    )

    const sourcesToggle = screen.getByRole('button', {
      name: /^Sources cited in this section \(\d+\)/,
    })
    expect(sourcesToggle).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(sourcesToggle)
    expect(sourcesToggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/Section 1\.5 Terms and Definitions, PDF page 13/)).toBeVisible()
  })

  it('never renders an empty pill when sourceId and edition are blank', () => {
    render(
      <MemoryRouter>
        <InlineCitationBadge sourceId="" edition="" locator="" deepLink="/library" />
      </MemoryRouter>
    )
    const fallbackLink = screen.getByRole('link', { name: 'Source' })
    expect(fallbackLink).toHaveTextContent('Source')
  })
})
