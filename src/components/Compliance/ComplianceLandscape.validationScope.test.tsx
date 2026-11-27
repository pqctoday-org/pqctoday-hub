// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { allComplianceFrameworks, getFrameworkById } from '@/data/complianceData'
import { ComplianceLandscape } from './ComplianceLandscape'
import { EvidenceClassLegend } from './EvidenceClassLegend'
import { FrameworkViewerHost } from './redesign/FrameworkViewerHost'
import { matchesCertType, pqcEvidenceLabel } from './recordSemantics'

// Passage fetching is independent of the navigation and evidence labels under test.
vi.mock('@/components/ui/SourcePassagesDrawer', () => ({ SourcePassagesDrawer: () => null }))

function LocationProbe() {
  return <output data-testid="location">{useLocation().search}</output>
}

describe('Compliance validation evidence scopes', () => {
  it('teaches distinct positive evidence scopes in the actual pillar facet and legend', () => {
    const change = vi.fn()
    render(
      <MemoryRouter>
        <ComplianceLandscape
          frameworks={allComplianceFrameworks}
          activePillar="certify"
          onPillarChange={change}
          viewMode="table"
        />
        <EvidenceClassLegend />
      </MemoryRouter>
    )
    const blurb = screen.getByTestId('pillar-blurb')
    expect(blurb).toHaveTextContent(
      'CAVP validates algorithm implementations, commonly through ACVP'
    )
    expect(blurb).toHaveTextContent('CMVP validates cryptographic modules to FIPS 140-3')
    expect(blurb).toHaveTextContent(
      'Common Criteria and EUCC evaluate a specified product and configuration against its Security Target'
    )
    expect(blurb).not.toHaveTextContent(
      'independently test that a product implements those algorithms correctly'
    )
    const facet = screen.getByRole('button', { name: /Compliance Frameworks/ })
    expect(screen.getByRole('button', { name: /Certification Schemes/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.click(facet)
    expect(change).toHaveBeenCalledWith('comply')
    const legend = screen.getByRole('complementary', { name: 'What the evidence proves' })
    expect(within(legend).getByText(/named algorithm implementation passed CAVP/)).toBeVisible()
    expect(within(legend).getByText(/defined cryptographic module and configuration/)).toBeVisible()
    expect(within(legend).getByText(/evaluated-product document names PQC/)).toBeVisible()
    expect(pqcEvidenceLabel('ACVP')).toBe('NIST CAVP validated algorithms')
    for (const type of ['Common Criteria', 'EUCC']) {
      expect(pqcEvidenceLabel(type)).toBe('Named in the Security Target')
    }
    expect(pqcEvidenceLabel('FIPS 140-3')).toBe("On the certificate's Approved Algorithms list")
  })

  it.each([
    ['FIPS-203', 'ML-KEM'],
    ['FIPS-204', 'ML-DSA'],
    ['FIPS-205', 'SLH-DSA'],
  ])('routes actual %s row to algorithm records, preserving its family filter', (id, family) => {
    const framework = getFrameworkById(id)
    expect(framework).toBeDefined()
    const close = vi.fn()
    render(
      <MemoryRouter initialEntries={['/compliance']}>
        <FrameworkViewerHost framework={framework!} pillar="standardize" onClose={close} />
        <LocationProbe />
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: 'Algorithm validation records' })
    expect(link).toHaveAttribute(
      'href',
      `/compliance?tab=products&rtab=acvp&pqc=${encodeURIComponent(family)}`
    )
    expect(link).toHaveAttribute(
      'title',
      `CAVP algorithm validation records for ${family}; not CMVP module certificates`
    )
    expect(screen.queryByRole('link', { name: 'Certified products' })).not.toBeInTheDocument()
    fireEvent.click(link)
    expect(close).not.toHaveBeenCalled()
    const params = new URLSearchParams(screen.getByTestId('location').textContent ?? '')
    expect(params.get('tab')).toBe('products')
    expect(params.get('pqc')).toBe(family)
    expect(matchesCertType({ type: 'ACVP' }, params.get('rtab')!)).toBe(true)
    for (const type of ['FIPS 140-3', 'Common Criteria', 'EUCC']) {
      expect(matchesCertType({ type }, params.get('rtab')!)).toBe(false)
    }
  })
})
