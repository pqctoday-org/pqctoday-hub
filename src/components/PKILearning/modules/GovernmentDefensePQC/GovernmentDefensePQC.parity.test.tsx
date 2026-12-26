// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Render + grounding checks for the Government & Defense module.
 *
 * The CNSA dates are the reason this module exists, and they are the kind of
 * fact that rots silently: the 2022 advisory carried a different,
 * per-equipment-type timetable (2025 to 2033), and the dated CNSSP 15
 * milestones are the ones the October 2026 FAQ (Ver 2.2) states. Pinning them
 * here means a future edit that drifts from that FAQ fails a test rather than
 * quietly teaching the wrong deadline.
 */
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { GovernmentDefensePQCModule } from './index'
import rawManifest from './manifest'
import { FEDERAL_MANDATES } from './data/mandateData'
import { MandateExplorer } from './workshop/MandateExplorer'
import { CNSA_MILESTONES, SUITE_COMPARISON } from './data/cnsaData'
import { resolveManifest } from '@/components/PKILearning/manifest/resolve'

const manifest = resolveManifest(rawManifest)

describe('GovernmentDefensePQC', () => {
  it('renders the module header and the standard tab set', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <GovernmentDefensePQCModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    expect(screen.getByRole('heading', { name: 'Government & Defense PQC' })).toBeInTheDocument()
    for (const name of ['Learn', 'Workshop', 'References']) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    }
  })

  it('is registered in the Industries track', () => {
    expect(manifest.track).toBe('Industries')
    expect(manifest.id).toBe('government-defense-pqc')
  })

  it('carries the CNSSP 15 dates exactly as the cached FAQ states them', () => {
    const dates = CNSA_MILESTONES.map((m) => m.date)
    expect(dates).toEqual(['1 January 2027', '31 December 2030', '31 December 2031', '2035'])
  })

  it('keeps the symmetric suite lines unchanged across CNSA 1.0 → 2.0', () => {
    // The asymmetry is the module's central teaching point: replacing "all
    // cryptography" is the wrong budget model, because AES and SHA survive.
    const symmetric = SUITE_COMPARISON.filter((r) => /Symmetric|Hashing/.test(r.purpose))
    expect(symmetric.length).toBeGreaterThan(0)
    for (const row of symmetric) {
      expect(row.cnsa2, row.purpose).toContain(row.cnsa1.split(' ')[0])
    }
  })

  it('replaces every public-key suite line', () => {
    const asymmetric = SUITE_COMPARISON.filter((r) => !/Symmetric|Hashing/.test(r.purpose))
    for (const row of asymmetric) {
      expect(row.cnsa1, row.purpose).not.toBe(row.cnsa2)
    }
  })

  it('gives the Preparedness Act only what it requires: inventory and a plan, not for NSS', () => {
    const act = FEDERAL_MANDATES.find((m) => m.id === 'qccpa')
    expect(act?.obligation).toContain('plan its migration')
    expect(act?.obligation).toContain('does not apply to National Security Systems')
    expect(act?.obligation).not.toContain('enforceable')
  })

  it('shows 2035 to civilian systems as a planning target, not a full-migration deadline', () => {
    render(
      <MemoryRouter>
        <MandateExplorer />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Federal civilian system' }))
    expect(screen.getByText(/Planning target: the final phase of OMB M-26-15/)).toBeInTheDocument()
    expect(screen.queryByText(/Full migration milestone/)).not.toBeInTheDocument()
  })
})
