// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Community record viewer states what the recorded review flag and the vetting institutions
 * do and do not establish, on every screen width (the phone used to carry these lines alone).
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { LeadersGrid } from './LeadersGrid'
import { leadersData } from '../../data/leadersData'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: () => ({ hits: [], mode: 'idle' as const, loading: false }),
}))

const leaderTag = (l: (typeof leadersData)[number]) => `LDR:${l.leaderId}`
const open = async (leader: (typeof leadersData)[number]) => {
  render(
    <MemoryRouter initialEntries={[`/leaders?open=${encodeURIComponent(leaderTag(leader))}`]}>
      <LeadersGrid />
    </MemoryRouter>
  )
  return screen.findByRole('complementary', { name: /^Record:/ })
}

describe('Community viewer: source limits', () => {
  it('names the institutions in the source metadata and says they do not establish review', async () => {
    const leader = leadersData.find(
      (l) => l.sourceKind === 'curated' && (l.vettingBody?.length ?? 0) > 0
    )!
    expect(leader, 'fixture: a person with vetting institutions').toBeDefined()
    const viewer = await open(leader)
    const limits = await within(viewer).findByTestId('leader-source-limits')
    expect(limits).toHaveTextContent('Institutions in source metadata')
    expect(limits).toHaveTextContent(leader.vettingBody!.join(', '))
    expect(limits).toHaveTextContent(
      'These recorded names do not establish institutional review or endorsement of this profile.'
    )
  })

  it('shows the recorded review flag only for a person who has one', async () => {
    const flagged = leadersData.find((l) => l.sourceKind === 'curated' && l.peerReviewed === 'yes')!
    expect(flagged, 'fixture: a person with the flag').toBeDefined()
    const viewer = await open(flagged)
    expect(
      await within(viewer).findByText(
        'Review flag recorded in the source data; this does not establish endorsement.'
      )
    ).toBeInTheDocument()
  })

  it('leaves both out for a person with neither', async () => {
    const plain = leadersData.find(
      (l) => l.sourceKind === 'curated' && l.peerReviewed !== 'yes' && !(l.vettingBody?.length ?? 0)
    )
    if (!plain) return
    const viewer = await open(plain)
    expect(within(viewer).queryByTestId('leader-source-limits')).not.toBeInTheDocument()
    expect(
      within(viewer).queryByText(
        'Review flag recorded in the source data; this does not establish endorsement.'
      )
    ).not.toBeInTheDocument()
  })
})
