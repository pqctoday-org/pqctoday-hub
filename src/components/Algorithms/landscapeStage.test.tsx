// SPDX-License-Identifier: AGPL-3.0-only
/** The stage a use case is shown at comes from two fields, and every count opens its own records. */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { IndustryLandscapeView } from './IndustryLandscapeView'
import { LANDSCAPE_STAGES, STAGE_LABEL, stageOf } from './landscapeStage'

const { useCases } = loadIndustryLandscape()
const ids = (match: (u: IndustryUseCase) => boolean) =>
  useCases
    .filter(match)
    .map((u) => u.useCaseId)
    .sort()
const isPublished = (u: IndustryUseCase) =>
  u.migrationStatus === 'draft' && u.pqcClaimBasis === 'standardised'
const isInDraft = (u: IndustryUseCase) =>
  u.migrationStatus === 'draft' && u.pqcClaimBasis !== 'standardised'

function Probe() {
  return <span data-testid="url">{useLocation().search}</span>
}
const renderAt = (search = '') =>
  render(
    <MemoryRouter initialEntries={[`/algorithms?tab=landscape${search}`]}>
      <IndustryLandscapeView />
      <Probe />
    </MemoryRouter>
  )
const cards = () => [...document.querySelectorAll<HTMLElement>('[data-use-case]')]
const listed = () =>
  cards()
    .map((c) => c.dataset.useCase)
    .sort()

describe('the stage of a use case', () => {
  it('a published standard with no use found is not called a draft', () => {
    expect(ids(isPublished).length).toBeGreaterThan(0)
    expect(ids(isInDraft).length).toBeGreaterThan(0)
    for (const u of useCases) {
      expect(stageOf(u), u.useCaseId).toBe(
        isPublished(u) ? 'published' : isInDraft(u) ? 'in-draft' : u.migrationStatus
      )
    }
  })

  it('each tile counts and opens exactly its own records, and the counts add up', async () => {
    const { unmount } = renderAt()
    const counts = new Map(
      LANDSCAPE_STAGES.map((stage) => {
        const tile = screen.getByRole('button', { name: new RegExp(STAGE_LABEL[stage]) })
        return [stage, Number(/^\d+/.exec(tile.textContent ?? '')?.[0])]
      })
    )
    expect([...counts.values()].reduce((a, b) => a + b, 0)).toBe(useCases.length)
    for (const stage of LANDSCAPE_STAGES) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(STAGE_LABEL[stage]) }))
      await waitFor(() => expect(screen.getByTestId('url')).toHaveTextContent(`migration=${stage}`))
      expect(listed(), stage).toEqual(ids((u) => stageOf(u) === stage))
      expect(listed()).toHaveLength(counts.get(stage) ?? -1)
    }
    unmount()
  })

  it('the chip on the card, the filter and the list title use the same words', () => {
    renderAt('&migration=published')
    const words = 'Standard published, no use found yet'
    expect(listed()).toEqual(ids(isPublished))
    for (const card of cards()) {
      expect(within(card).getByText(words)).toBeInTheDocument()
      expect(within(card).queryByText('PQC drafts')).toBeNull()
    }
    expect(screen.getByText(`Stage: ${words}`)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: words })).toBeInTheDocument()
  })

  it('an older ?migration=draft link still opens both groups', () => {
    renderAt('&migration=draft')
    expect(listed()).toEqual([...ids(isPublished), ...ids(isInDraft)].sort())
  })

  it('the words beside "Proposed" do not deny the drafts that the "PQC drafts" badge speaks of', () => {
    const both = useCases.filter((u) => isInDraft(u) && u.pqcClaimBasis === 'proposed')
    expect(both.length).toBeGreaterThan(0)
    renderAt('&migration=in-draft')
    for (const u of both) {
      const card = cards().find((c) => c.dataset.useCase === u.useCaseId)!
      expect(within(card).getByText(STAGE_LABEL['in-draft'])).toBeInTheDocument()
      expect(
        within(card).getByText(/early drafts, plans, studies or trials.*no published standard/)
      ).toBeInTheDocument()
      expect(card).not.toHaveTextContent(/no standard, finished or in progress/)
    }
  })
})
