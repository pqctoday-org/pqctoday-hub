// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Characterization tests for AlgorithmsView's URL-sync contract — the SAFETY NET
 * for the upcoming `useAlgorithmExplorer` extraction (C5-full). These pin the
 * filter → URL writes and deep-link reads that the shell-focused
 * AlgorithmsView.test.tsx does NOT cover, so the refactor is provably
 * behaviour-preserving for the standalone /algorithms page. They must keep
 * passing unchanged before AND after the hook extraction.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { AlgorithmsView } from './AlgorithmsView'
import { usePersonaStore } from '@/store/usePersonaStore'

vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: () => ({ hits: [], mode: 'idle' as const, loading: false }),
}))
vi.mock('./AlgorithmComparison', () => ({
  AlgorithmComparison: () => <div data-testid="transition-body" />,
}))
vi.mock('./AlgorithmDetailedComparison', () => ({
  AlgorithmDetailedComparison: () => <div data-testid="detailed-body" />,
}))
vi.mock('../../data/pqcAlgorithmsData', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../data/pqcAlgorithmsData')>()),
  loadPQCAlgorithmsData: vi.fn().mockResolvedValue([]),
  loadedFileMetadata: { filename: 'x.csv', date: null },
  getFunctionGroup: () => 'KEM',
  isClassical: () => false,
}))
vi.mock('../../data/algorithmsData', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../data/algorithmsData')>()),
  loadAlgorithmsData: vi.fn().mockResolvedValue([]),
  loadedTransitionMetadata: { filename: 'x.csv', date: null },
  getCryptoFamilyFromPQCName: () => 'Lattice',
  getTransitionFunctionGroup: () => 'KEM',
}))

// Render the live URL search string into the DOM (no outer-variable mutation —
// the react-compiler lint rule forbids side effects in render).
function Probe() {
  return <span data-testid="url-search">{useLocation().search}</span>
}
const urlSearch = () => screen.getByTestId('url-search').textContent ?? ''
const renderAt = (entry = '/algorithms') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AlgorithmsView />
      <Probe />
    </MemoryRouter>
  )

describe('AlgorithmsView — URL-sync characterization (pre-refactor net)', () => {
  beforeEach(() => {
    // A non-curious persona so the filter toolbar (incl. quick views) renders.
    usePersonaStore.setState({
      selectedPersona: 'developer',
      hasSeenPersonaPicker: true,
      experienceLevel: null,
    })
  })

  // NIST picks / FIPS-validated used to write family=Lattice / status=Certified
  // — a proxy that both mislabeled results (status=Certified also matches
  // non-FIPS regional standards like AIMer/HAETAE/Classic-McEliece) and
  // excluded results the preset's own tooltip promised (family=Lattice
  // excludes SLH-DSA, which is Hash-based). Both presets now write a
  // dedicated `quickview` param instead, resolved against the algorithm's own
  // FIPS designation (see isFipsValidated/isNistPick in useAlgorithmExplorer.ts).
  it('the NIST-picks quick view writes quickview=nist-picks and clears family/status', async () => {
    renderAt('/algorithms?family=Composite&status=Candidate')
    fireEvent.click(await screen.findByRole('button', { name: /NIST picks/i }))
    await waitFor(() => expect(urlSearch()).toContain('quickview=nist-picks'))
    expect(urlSearch()).not.toContain('family=')
    expect(urlSearch()).not.toContain('status=')
  })

  it('the final-NIST-standards quick view writes the canonical URL id and no family', async () => {
    renderAt()
    // The quick view is a pill in the facet column, and also a door among the At a glance tiles.
    fireEvent.click((await screen.findAllByRole('button', { name: /Final NIST standards/i }))[0])
    await waitFor(() => expect(urlSearch()).toContain('quickview=final-nist-standards'))
    expect(urlSearch()).not.toContain('family=')
  })

  it('normalizes the legacy FIPS-validated URL id', async () => {
    renderAt('/algorithms?quickview=fips-validated')
    await waitFor(() => expect(urlSearch()).toContain('quickview=final-nist-standards'))
    expect(urlSearch()).not.toContain('quickview=fips-validated')
  })

  // quickview=none is written only for a role whose own default filters would otherwise come back
  // on reload (see algorithmCompare.test.tsx); a developer has none, so the address is clean.
  it('Clear filters clears all filter params and leaves a clean address', async () => {
    renderAt('/algorithms?family=Lattice&status=Certified&level=5&quickview=nist-picks')
    fireEvent.click(await screen.findByRole('button', { name: /^Clear filters/i }))
    await waitFor(() => expect(urlSearch()).not.toContain('family='))
    expect(urlSearch()).not.toContain('status=')
    expect(urlSearch()).not.toContain('level=')
    expect(urlSearch()).not.toContain('quickview=')
  })

  it('honours a deep-linked tab (?tab=detailed) over the persona default', async () => {
    renderAt('/algorithms?tab=detailed')
    expect(await screen.findByTestId('detailed-body')).toBeInTheDocument()
  })

  it('keeps the active tab in the URL when filters change (no tab loss)', async () => {
    renderAt('/algorithms?tab=detailed')
    await screen.findByTestId('detailed-body')
    fireEvent.click(await screen.findByRole('button', { name: /NIST picks/i }))
    await waitFor(() => expect(urlSearch()).toContain('quickview=nist-picks'))
    // the detailed tab is still active + in the URL
    expect(urlSearch()).toContain('tab=detailed')
    expect(screen.getByTestId('detailed-body')).toBeInTheDocument()
  })
})
