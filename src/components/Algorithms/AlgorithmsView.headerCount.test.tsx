// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The count beside the Algorithms title is the size of the open tab's own list, taken from the
 * loaded data, never a typed number. The loaders are the real ones.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AlgorithmsView } from './AlgorithmsView'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { algorithmsData } from '@/data/algorithmsData'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'
import { transitionCounts } from './transitionCounts'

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
  const open = async (tab: string) => {
    const view = render(
      <MemoryRouter initialEntries={[`/algorithms?prefs=off&tab=${tab}`]}>
        <AlgorithmsView />
      </MemoryRouter>
    )
    await act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    })
    return view
  }

  it('each tab shows the size of its own list', async () => {
    const lists = [
      ['transition-guide', transitionCounts(algorithmsData).rows, 'transition rows'],
      ['detailed-comparison', (await loadPQCAlgorithmsData()).length, 'parameter sets'],
      ['protocol-support', PROTOCOL_MATRIX.filter((p) => !p.historical).length, 'protocols'],
      ['industry-landscape', loadIndustryLandscape().useCases.length, 'use cases'],
    ] as const
    for (const [tab, size, unit] of lists) {
      expect(size).toBeGreaterThan(0)
      const { unmount } = await open(tab)
      // The heading line of a list may repeat the figure; the header is the first to say it.
      expect(
        (await screen.findAllByText(`${size.toLocaleString('en-GB')} ${unit}`)).length,
        tab
      ).toBeGreaterThan(0)
      unmount()
    }
  })

  it('the validation tab lists nothing countable, so it shows no count', async () => {
    await open('validation')
    expect(
      await screen.findByRole('heading', { level: 1, name: /Post-Quantum Algorithms/ })
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/^\d+ (parameter sets|transition rows|protocols|use cases)$/)
    ).toBeNull()
  })

  it('the catalogue line counts the same loaded catalogue', async () => {
    const catalogue = await loadPQCAlgorithmsData()
    await open('detailed-comparison')
    expect(await screen.findByTestId('catalogue-row-counts')).toHaveTextContent(
      `${catalogue.length} catalog rows shown`
    )
  })
})
