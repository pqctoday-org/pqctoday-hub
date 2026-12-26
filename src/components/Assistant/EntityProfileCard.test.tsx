// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { EntityProfileCard } from './EntityProfileCard'
import { ResponseCard } from './ResponseCard'
import type { RenderableAnswer } from './answerRules'
import {
  forgetKnowledgeProfiles,
  type EntityProfile,
  type KnowledgeProfilesDoc,
} from '@/services/knowledge/knowledgeProfiles'
import type { AssistantTurn } from '@/store/useAssistantSessionStore'
import { directAnswerCnsa } from '@/test/fixtures/assistantAnswers'

const SAMPLE_PROFILE: EntityProfile = {
  id: 'CMP:CNSA-2',
  type: 'compliance',
  label: 'CNSA 2.0',
  summary:
    'NSA post-quantum algorithm suite and migration milestones for national security systems.',
  time_span: '2025–2035',
  facts: [
    { text: 'Selects ML-KEM-1024 for key establishment.', source_id: 'CMP:CNSA-2' },
    { text: 'Selects ML-DSA-87 for digital signatures.', source_id: 'CMP:CNSA-2' },
    {
      text: 'Software and firmware signing migration begins in 2025.',
      source_id: 'LIB:CNSA-2-FAQ',
    },
  ],
}

/** The card is folded to one line; open it as a reader does. */
function openCard(label: string) {
  fireEvent.click(screen.getByRole('button', { name: `At a glance: ${label}` }))
}

afterEach(() => {
  forgetKnowledgeProfiles()
  vi.restoreAllMocks()
})

describe('EntityProfileCard', () => {
  it('renders an accessible At a glance section with label, time span, summary, facts, and source count', () => {
    render(<EntityProfileCard profile={SAMPLE_PROFILE} />)

    const region = screen.getByRole('region', { name: 'At a glance: CNSA 2.0' })
    // Folded by default, so the open answer card keeps its height budget.
    const toggle = within(region).getByRole('button', { name: 'At a glance: CNSA 2.0' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(within(region).getByText(SAMPLE_PROFILE.summary)).not.toBeVisible()
    openCard('CNSA 2.0')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(within(region).getByText(SAMPLE_PROFILE.summary)).toBeVisible()
    expect(within(region).getByRole('heading', { name: 'CNSA 2.0' })).toBeInTheDocument()
    expect(within(region).getByText('2025–2035')).toBeInTheDocument()
    expect(within(region).getByText(SAMPLE_PROFILE.summary)).toBeInTheDocument()

    const items = within(region).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent('Selects ML-KEM-1024 for key establishment.')
    expect(within(region).getByText('Grounded in 2 Hub records')).toBeInTheDocument()
  })

  it('uses singular wording for a single unique source and omits time_span when absent', () => {
    const minimal: EntityProfile = {
      id: 'ALG:ml-kem',
      type: 'algorithm',
      label: 'ML-KEM',
      summary: 'Lattice-based key encapsulation mechanism standardized in FIPS 203.',
      facts: [{ text: 'Standardized by NIST in August 2024.', source_id: 'LIB:FIPS 203' }],
    }

    render(<EntityProfileCard profile={minimal} />)
    openCard('ML-KEM')

    const region = screen.getByRole('region', { name: 'At a glance: ML-KEM' })
    expect(within(region).queryByText(/2025/)).toBeNull()
    expect(within(region).getByText('Grounded in 1 Hub record')).toBeInTheDocument()
  })

  it('caps the bulleted list at 5 facts', () => {
    const manyFacts: EntityProfile = {
      ...SAMPLE_PROFILE,
      facts: Array.from({ length: 7 }, (_, i) => ({
        text: `Verified fact ${i + 1}.`,
        source_id: `SRC:${i + 1}`,
      })),
    }

    render(<EntityProfileCard profile={manyFacts} />)
    openCard('CNSA 2.0')

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(5)
    expect(screen.queryByText('Verified fact 6.')).toBeNull()
  })
})

describe('ResponseCard entity profile integration', () => {
  const turn: AssistantTurn = {
    id: 'turn-cnsa',
    question: directAnswerCnsa.question,
    status: 'done',
    answer: directAnswerCnsa as RenderableAnswer,
  }

  it('displays EntityProfileCard above the resource tabs when a matching profile loads', async () => {
    const doc: KnowledgeProfilesDoc = {
      schema: 'knowledge-profiles/1',
      counts: { profiles: 1 },
      profiles: { 'CMP:CNSA-2': SAMPLE_PROFILE },
    }
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(doc), { status: 200 })
    )

    render(
      <ResponseCard
        turn={turn}
        open={true}
        onOpen={vi.fn()}
        nav={undefined}
        onNav={vi.fn()}
        onAction={vi.fn()}
      />,
      { wrapper: MemoryRouter }
    )

    const profileRegion = await screen.findByRole('region', { name: 'At a glance: CNSA 2.0' })
    const tablist = screen.getByRole('tablist')
    // Profile card appears before the resource tabs in DOM order.
    expect(
      profileRegion.compareDocumentPosition(tablist) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('renders nothing for EntityProfileCard when no profile matches or fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Not found', { status: 404 }))

    render(
      <ResponseCard
        turn={turn}
        open={true}
        onOpen={vi.fn()}
        nav={undefined}
        onNav={vi.fn()}
        onAction={vi.fn()}
      />,
      { wrapper: MemoryRouter }
    )

    await waitFor(() => {
      expect(screen.getByRole('tablist')).toBeInTheDocument()
    })
    expect(screen.queryByRole('region', { name: /At a glance/ })).toBeNull()
  })
})
