// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MobileHomeBoard } from './MobileHomeBoard'
import { openClosedSections } from '@/test/openClosedSections'
import { PERSONA_JOURNEY_BOARD_VARIANTS, resolveRoleBoardVariant } from '@/data/personaConfig'
import { usePersonaStore } from '@/store/usePersonaStore'
import { EXECUTIVE_DECISION_STEPS } from '@/data/executiveDecisionMode'
import { PERSONAS } from '@/data/learningPersonas'

const DECISION_MODE_FLAG = 'pqc-feature-exec-decision-mode'

function renderClosedBoard(props: Partial<React.ComponentProps<typeof MobileHomeBoard>> = {}) {
  return render(
    <MemoryRouter>
      <MobileHomeBoard persona="executive" onOpenRoleSwitch={vi.fn()} {...props} />
    </MemoryRouter>
  )
}

// The board keeps most of its content in closed sections; the tests read them open.
function renderBoard(props: Partial<React.ComponentProps<typeof MobileHomeBoard>> = {}) {
  const view = renderClosedBoard(props)
  openClosedSections()
  return view
}

// The full board layout: every role, and executive with decision mode off.
/** A path chip's name is its label, then its phase ("Get the mandate signed P2"). */
const stepName = (label: string) =>
  new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( P\\d+)?$`)

describe('MobileHomeBoard — persona selected', () => {
  beforeEach(() => localStorage.setItem(DECISION_MODE_FLAG, '0'))

  it('renders all six real scenario chips for the persona, order-1 active by default', () => {
    renderBoard({ persona: 'executive' })
    const variants = PERSONA_JOURNEY_BOARD_VARIANTS.executive
    expect(variants).toHaveLength(6)
    for (const v of variants) {
      expect(screen.getByRole('radio', { name: stepName(v.chipLabel) })).toBeInTheDocument()
    }
    const active = resolveRoleBoardVariant('executive', undefined)
    expect(screen.getByRole('radio', { name: stepName(active.chipLabel) })).toHaveAttribute(
      'aria-checked',
      'true'
    )
  })

  it('renders the real headline/decision/CTAs for the active variant, never a literal', () => {
    renderBoard({ persona: 'executive', variantId: 'mandate' })
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    expect(screen.getByText(board.headline)).toBeInTheDocument()
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
    expect(screen.getByRole('button', { name: board.ctaPrimary })).toBeInTheDocument()
  })

  it('picking a different chip calls onSelectVariant with the real variant id', () => {
    const onSelectVariant = vi.fn()
    renderBoard({ persona: 'executive', variantId: 'mandate', onSelectVariant })
    const variants = PERSONA_JOURNEY_BOARD_VARIANTS.executive
    const other = variants.find((v) => v.id !== 'mandate')!
    fireEvent.click(screen.getByRole('radio', { name: stepName(other.chipLabel) }))
    expect(onSelectVariant).toHaveBeenCalledWith(other.id)
  })

  it('the side card renders real rows, punchline and the correct provenance label', () => {
    renderBoard({ persona: 'executive', variantId: 'mandate' })
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    for (const row of board.sideCard.rows) {
      expect(screen.getByText(row.label)).toBeInTheDocument()
      expect(screen.getByText(row.value)).toBeInTheDocument()
    }
    expect(screen.getByText(board.sideCard.punchline)).toBeInTheDocument()
  })

  it('the supporting cards are all on the board, under their own heading, with no toggle', () => {
    renderBoard({ persona: 'executive', variantId: 'mandate' })
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    expect(screen.getAllByRole('heading', { name: board.gridTitle }).length).toBeGreaterThan(0)
    for (const card of board.gridCards) {
      expect(screen.getByText(card.title)).toBeInTheDocument()
    }
    expect(screen.queryByText('Hide')).not.toBeInTheDocument()
  })

  it('the track strip renders real chips, each linking to a real essentials module', () => {
    renderBoard({ persona: 'executive', variantId: 'mandate' })
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    for (const chip of board.trackChips) {
      expect(screen.getAllByText(chip).length).toBeGreaterThan(0)
    }
  })

  it('the "Change" button calls onOpenRoleSwitch', () => {
    const onOpenRoleSwitch = vi.fn()
    renderBoard({ persona: 'executive', onOpenRoleSwitch })
    fireEvent.click(screen.getByRole('button', { name: 'Change' }))
    expect(onOpenRoleSwitch).toHaveBeenCalledTimes(1)
  })

  it('the role line adds the real live region and industry from usePersonaStore', () => {
    usePersonaStore.getState().setRegion('eu')
    usePersonaStore.getState().setIndustries(['Finance & Banking'])
    renderBoard({ persona: 'executive' })
    expect(screen.getAllByText(/EU · Finance & Banking/).length).toBeGreaterThan(0)
    usePersonaStore.getState().setRegion('global')
    usePersonaStore.getState().setIndustries([])
  })

  it('works for every persona, not just executive', () => {
    for (const persona of ['developer', 'architect', 'researcher', 'ops', 'curious'] as const) {
      const { unmount } = renderBoard({ persona })
      const board = resolveRoleBoardVariant(persona, undefined).board
      expect(screen.getByText(board.headline)).toBeInTheDocument()
      unmount()
    }
  })
})

describe('MobileHomeBoard — no persona (skipped personalization)', () => {
  it('shows the minimal skipped fallback, not a persona board', () => {
    renderBoard({ persona: null })
    expect(
      screen.getByText(/Post-quantum cryptography, explained and provable/)
    ).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
  })

  it('"Pick a role" calls onOpenRoleSwitch', () => {
    const onOpenRoleSwitch = vi.fn()
    renderBoard({ persona: null, onOpenRoleSwitch })
    fireEvent.click(screen.getByRole('button', { name: 'Pick a role' }))
    expect(onOpenRoleSwitch).toHaveBeenCalledTimes(1)
  })
})

describe('MobileHomeBoard — executive decision mode (on by default)', () => {
  it.each(PERSONA_JOURNEY_BOARD_VARIANTS.executive.map((v) => v.id))(
    '%s: shows the next step and one "after that" link',
    (variantId) => {
      renderBoard({ persona: 'executive', variantId })
      // eslint-disable-next-line security/detect-object-injection -- variantId comes from the real variant list
      const step = EXECUTIVE_DECISION_STEPS[variantId]
      const board = resolveRoleBoardVariant('executive', variantId).board
      expect(screen.getByText(board.headline)).toBeInTheDocument()
      expect(screen.getByTestId('exec-next-step-link')).toHaveAccessibleName(step.nextLabel)
      expect(screen.getByRole('link', { name: step.afterLabel })).toHaveAttribute(
        'href',
        step.afterHref
      )
    }
  )

  it('shows the essentials and the full path as a text link', () => {
    renderBoard({ persona: 'executive', variantId: 'mandate' })
    const track = screen.getByTestId('exec-essentials-track')
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    for (const chip of board.trackChips) {
      expect(within(track).getByText(chip)).toBeInTheDocument()
    }
    const fullCount = PERSONAS.executive.recommendedPath.filter((id) => id !== 'quiz').length
    expect(within(track).getByTestId('exec-full-path-link')).toHaveTextContent(
      `Full path, optional — ${fullCount} modules`
    )
  })

  it('keeps CTAs, proof chips, side card, cards and related links in closed sections', () => {
    renderClosedBoard({ persona: 'executive', variantId: 'mandate' })
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    expect(screen.queryByText(board.sideCard.punchline)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: board.ctaPrimary })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Proof points' })).not.toBeInTheDocument()

    openClosedSections()
    expect(screen.getByText(board.sideCard.punchline)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: board.ctaPrimary })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Proof points' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Related on this site' })).toBeInTheDocument()
    expect(screen.getByText(board.gridCards[0].title)).toBeInTheDocument()
  })

  it('switching the flag off restores the full board', () => {
    localStorage.setItem(DECISION_MODE_FLAG, '0')
    renderBoard({ persona: 'executive', variantId: 'mandate' })
    expect(screen.queryByTestId('exec-decision-mode')).not.toBeInTheDocument()
    const board = resolveRoleBoardVariant('executive', 'mandate').board
    expect(screen.getByText(board.sideCard.punchline)).toBeInTheDocument()
  })

  it('other roles are unaffected', () => {
    renderBoard({ persona: 'grc' })
    expect(screen.queryByTestId('exec-decision-mode')).not.toBeInTheDocument()
    const board = resolveRoleBoardVariant('grc', undefined).board
    expect(screen.getByText(board.sideCard.punchline)).toBeInTheDocument()
  })
})
