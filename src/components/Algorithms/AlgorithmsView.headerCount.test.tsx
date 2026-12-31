// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Algorithms header counts the algorithms the page lists: the same loaded catalogue the
 * "catalogue rows shown" line counts, never a typed number. The loader is the real one.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AlgorithmsView } from './AlgorithmsView'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'

vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: () => ({ hits: [], mode: 'idle' as const, loading: false }),
}))
vi.mock('@/components/shared/PersonaPageNote', () => ({
  PersonaPageNote: () => <div data-testid="persona-page-note" />,
}))
vi.mock('./AlgorithmComparison', () => ({ AlgorithmComparison: () => <div /> }))
vi.mock('./AlgorithmDetailedComparison', () => ({ AlgorithmDetailedComparison: () => <div /> }))
vi.mock('./AlgorithmValidationView', async () => {
  const { AlgorithmsTabFrame } = await import('./AlgorithmsTabFrame')
  return {
    AlgorithmValidationView: ({
      shell,
    }: {
      shell?: import('./AlgorithmsTabFrame').AlgorithmsShell
    }) => <AlgorithmsTabFrame shell={shell} main={<div />} />,
  }
})

describe('Algorithms header count', () => {
  it('equals the catalogue the page loads and lists', async () => {
    const catalogue = await loadPQCAlgorithmsData()
    expect(catalogue.length).toBeGreaterThan(0)
    render(
      <MemoryRouter initialEntries={['/algorithms?prefs=off']}>
        <AlgorithmsView />
      </MemoryRouter>
    )
    await act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    })
    expect(
      await screen.findByText(`${catalogue.length.toLocaleString('en-GB')} parameter sets`)
    ).toBeInTheDocument()
    expect(screen.getByTestId('catalogue-row-counts')).toHaveTextContent(
      `${catalogue.length} catalog rows shown`
    )
  })
})
