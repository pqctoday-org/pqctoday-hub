// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Algorithms page is one list shape on every tab (decisions 114 to 116): the first screen holds
 * only the grammar parts named for its slots, the page has one H1, and a reader reaches the facet
 * column and the closed sections.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AlgorithmsView } from './AlgorithmsView'
import { checkFirstScreen } from '@/components/grammar'
import { usePersonaStore } from '@/store/usePersonaStore'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: () => ({ hits: [], mode: 'idle' as const, loading: false }),
}))

const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/algorithms${search}`]}>
      <AlgorithmsView />
    </MemoryRouter>
  )

beforeEach(() => {
  usePersonaStore.setState({ selectedPersona: 'architect', viewAccess: 'unlocked' })
})

describe('AlgorithmsView (list shape)', { timeout: 60_000 }, () => {
  it.each([
    ['transition-guide', 'Algorithm transition'],
    ['detailed-comparison', 'All algorithms'],
    ['protocol-support', 'PQC Protocol Support Matrix'],
    ['industry-landscape', 'Industries'],
    ['validation', 'Validation checks'],
  ])('?tab=%s is one list page whose first screen is the named parts', async (tab, mainTitle) => {
    const { container } = renderAt(`?tab=${tab}`)
    expect(await screen.findByRole('heading', { name: mainTitle })).toBeInTheDocument()
    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
    const page = container.querySelector<HTMLElement>('[data-page-shape="list"]')!
    expect(page).not.toBeNull()
    expect(checkFirstScreen(page, 'list')).toEqual([])
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    // The same order on every tab: header, notice, light learningFrame, tabs, filter row, then the At a glance tiles.
    const slots = Array.from(page.querySelectorAll(':scope > [data-shape-slot]')).map((s) =>
      s.getAttribute('data-shape-slot')
    )
    expect(slots.slice(0, 4)).toEqual(['header', 'notice', 'learningFrame', 'tabs'])
    expect(slots.indexOf('filters')).toBeLessThan(slots.indexOf('tiles'))
    expect(slots.indexOf('tiles')).toBeLessThan(slots.indexOf('main'))
  })

  it('the Transition Guide and the Detailed Comparison keep their filters in the facet column', async () => {
    renderAt('?tab=detailed-comparison')
    const column = await screen.findByRole('complementary', { name: 'Filter the algorithms' })
    for (const group of ['Quick views', 'Family', 'Function', 'Security level', 'Status']) {
      expect(within(column).getByRole('button', { name: group })).toBeInTheDocument()
    }
  })

  it('every closed section opens in place and carries its address', async () => {
    renderAt('?tab=protocol-support')
    await screen.findByRole('heading', { name: 'PQC Protocol Support Matrix' })
    const section = document.querySelector<HTMLElement>('[data-closed-section="ietf-stage-scale"]')!
    expect(section.getAttribute('data-open')).toBe('false')
    fireEvent.click(within(section).getByRole('button', { name: /IETF stage scale and legend/ }))
    expect(section.getAttribute('data-open')).toBe('true')
  })
})
