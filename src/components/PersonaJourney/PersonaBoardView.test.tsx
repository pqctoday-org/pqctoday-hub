// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Tests for the shared, persona-agnostic PersonaBoardView skeleton. Renders
 * each of the 7 real PERSONA_JOURNEY_BOARD entries and asserts the shared
 * rendering contract holds for all of them: headline renders, all 3 grid
 * cards render with only the 3rd highlighted, the capstone chip is present
 * for the 6 personas that define one and genuinely absent (not an empty
 * chip) for researcher, and researcher's customSideCard override slot fully
 * replaces the data-driven side card.
 */
import { beforeEach, describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { ReactElement } from 'react'
import { PersonaBoardView } from './PersonaBoardView'
import { openClosedSections } from '@/test/openClosedSections'
import {
  PERSONA_JOURNEY_BOARD,
  PERSONA_JOURNEY_BOARD_VARIANTS,
  resolveRoleBoardVariant,
  RESEARCHER_FIELD_WATCH_VARIANT_ID,
} from '@/data/personaConfig'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { essentialsTrackChips } from '@/data/trackChips'
import { EXECUTIVE_DECISION_STEPS } from '@/data/executiveDecisionMode'

/** A closed section's heading also carries its summary and count; the title is what it starts with. */
const startsWith = (title: string) => new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)

const ALL_PERSONAS = Object.keys(PERSONA_JOURNEY_BOARD) as PersonaId[]

// ctaPrimary/ctaSecondary call useNavigate() (2026-08-01: the buttons used to
// have no click behavior at all) — every render needs a Router ancestor now.
function renderBoard(ui: ReactElement) {
  const view = render(<MemoryRouter>{ui}</MemoryRouter>)
  // The board keeps most of its content in closed sections; the tests read them open.
  openClosedSections()
  return view
}

// The full board layout below is the contract for every role, and for the
// executive role when decision mode is switched off. Decision mode (on by
// default for executive) has its own describe block at the end of this file.
const DECISION_MODE_FLAG = 'pqc-feature-exec-decision-mode'

describe('PersonaBoardView', () => {
  beforeEach(() => localStorage.setItem(DECISION_MODE_FLAG, '0'))

  it('covers all 8 real personas', () => {
    expect(ALL_PERSONAS).toHaveLength(8)
  })

  it.each(ALL_PERSONAS)('renders the %s board headline from config', (personaId) => {
    renderBoard(<PersonaBoardView personaId={personaId} />)
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    expect(screen.getByText(PERSONA_JOURNEY_BOARD[personaId].headline)).toBeInTheDocument()
  })

  it.each(ALL_PERSONAS)(
    'renders all 3 grid cards for %s, with only the 3rd carrying the highlight',
    (personaId) => {
      renderBoard(<PersonaBoardView personaId={personaId} />)
      // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
      const board = PERSONA_JOURNEY_BOARD[personaId]

      board.gridCards.forEach((card) => {
        expect(screen.getByText(card.title)).toBeInTheDocument()
      })

      const card0 = screen.getByTestId('grid-card-0')
      const card1 = screen.getByTestId('grid-card-1')
      const card2 = screen.getByTestId('grid-card-2')

      expect(card0.getAttribute('data-highlighted')).toBe('false')
      expect(card1.getAttribute('data-highlighted')).toBe('false')
      expect(card2.getAttribute('data-highlighted')).toBe('true')

      // The highlight must show up as an actual visual treatment too, not
      // just the data attribute.
      expect(card2.className).toMatch(/border-highlight-border/)
      expect(card0.className).not.toMatch(/border-highlight-border/)
      expect(card1.className).not.toMatch(/border-highlight-border/)
    }
  )

  it('every persona except the researcher defines a capstone chip', () => {
    // The researcher's chip is a pending board-copy row (Learn already shows the
    // researcher a locked capstone); once it lands the researcher joins this list
    // and the chip renders through the same data-driven path as the others.
    const personasWithout = ALL_PERSONAS.filter(
      // eslint-disable-next-line security/detect-object-injection -- id is drawn from ALL_PERSONAS itself
      (id) => PERSONA_JOURNEY_BOARD[id].capstoneChip === undefined
    )
    expect(personasWithout.filter((id) => id !== 'researcher')).toEqual([])
  })

  it.each(
    ALL_PERSONAS.filter(
      // eslint-disable-next-line security/detect-object-injection -- id is drawn from ALL_PERSONAS itself
      (id) => PERSONA_JOURNEY_BOARD[id].capstoneChip !== undefined
    )
  )('renders the capstone chip with its configured label for %s', (personaId) => {
    renderBoard(<PersonaBoardView personaId={personaId} />)
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    const board = PERSONA_JOURNEY_BOARD[personaId]
    expect(screen.getByTestId('capstone-chip').textContent).toBe(board.capstoneChip?.label)
  })

  it('renders a capstone chip exactly when the board defines one (never an empty chip)', () => {
    for (const personaId of ALL_PERSONAS) {
      // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
      const chip = PERSONA_JOURNEY_BOARD[personaId].capstoneChip
      const { unmount } = renderBoard(<PersonaBoardView personaId={personaId} />)
      const rendered = screen.queryByTestId('capstone-chip')
      if (chip) expect(rendered?.textContent, personaId).toBe(chip.label)
      else expect(rendered, personaId).toBeNull()
      unmount()
    }
  })

  it('renders the default data-driven side card when no override is passed', () => {
    renderBoard(<PersonaBoardView personaId="executive" />)
    expect(screen.getByTestId('default-side-card')).toBeInTheDocument()
    expect(screen.getByText(PERSONA_JOURNEY_BOARD.executive.sideCard.title)).toBeInTheDocument()
  })

  it('replaces the default side card with customSideCard for researcher', () => {
    renderBoard(
      <PersonaBoardView
        personaId="researcher"
        customSideCard={<div data-testid="field-watch-card">Lattice / ML-KEM: 6 revisions</div>}
      />
    )
    expect(screen.getByTestId('field-watch-card')).toBeInTheDocument()
    expect(screen.queryByTestId('default-side-card')).toBeNull()
    // The static config's stub side-card title must not leak through once
    // the live field-watch override is supplied.
    expect(screen.queryByText(PERSONA_JOURNEY_BOARD.researcher.sideCard.title)).toBeNull()
  })

  it('ignores customSideCard for every persona other than researcher', () => {
    renderBoard(
      <PersonaBoardView
        personaId="executive"
        customSideCard={<div data-testid="field-watch-card">Should not render here</div>}
      />
    )
    expect(screen.queryByTestId('field-watch-card')).toBeNull()
    expect(screen.getByTestId('default-side-card')).toBeInTheDocument()
  })

  // 2026-08-01 bug fix: the CTA buttons rendered with zero click behavior at
  // all ("none of the buttons on the page does anything") — every persona
  // needs a real, non-empty destination for both CTAs, and clicking must
  // actually navigate there.
  it.each(ALL_PERSONAS)('%s: both CTAs have a real, non-empty href', (personaId) => {
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    const board = PERSONA_JOURNEY_BOARD[personaId]
    expect(board.ctaPrimaryHref).toMatch(/^\//)
    expect(board.ctaSecondaryHref).toMatch(/^\//)
  })

  it("clicking ctaPrimary navigates to the board's configured ctaPrimaryHref", async () => {
    const { default: userEvent } = await import('@testing-library/user-event')
    const { useLocation } = await import('react-router')
    const user = userEvent.setup()
    const seenLocations: string[] = []
    function LocationProbe() {
      const loc = useLocation()
      seenLocations.push(loc.pathname + loc.search)
      return null
    }
    render(
      <MemoryRouter initialEntries={['/']}>
        <PersonaBoardView personaId="executive" />
        <LocationProbe />
      </MemoryRouter>
    )
    await user.click(screen.getByText(PERSONA_JOURNEY_BOARD.executive.ctaPrimary))
    expect(seenLocations.at(-1)).toBe(PERSONA_JOURNEY_BOARD.executive.ctaPrimaryHref)
  })

  it('places the selected step action directly in main before the learning modules closed section', () => {
    render(
      <MemoryRouter>
        <PersonaBoardView personaId="developer" variantId="sizing" />
      </MemoryRouter>
    )
    const sizing = resolveRoleBoardVariant('developer', 'sizing').board
    const actionPanel = screen.getByTestId('step-action-panel')
    const modulesSection = document.querySelector(
      '[data-closed-section="role-modules"]'
    ) as HTMLElement

    expect(modulesSection).not.toBeNull()
    // The selected step's primary CTA sits inside main (visible without expanding any section)
    expect(within(actionPanel).getByRole('button', { name: sizing.ctaPrimary })).toBeInTheDocument()
    // The static learning modules sit collapsed after main
    expect(modulesSection).toHaveAttribute('data-open', 'false')
    expect(
      actionPanel.compareDocumentPosition(modulesSection) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  // 2026-08-01 bug fix: trackChips were plain <li>s with no link at all
  // ("link to learn modules are still not wired"). Each chip is positionally
  // 1:1 with the persona's real essentials module id (drift-guarded in
  // personaConfig.test.ts) and must link to that module's real page.
  it.each(ALL_PERSONAS)('%s: every trackChip links to its real /learn/:moduleId', (personaId) => {
    renderBoard(<PersonaBoardView personaId={personaId} />)
    const essentials = PERSONAS[personaId].essentials
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    const chips = essentialsTrackChips(personaId, PERSONA_JOURNEY_BOARD[personaId].trackChips)
    // Scoped to the track strip: since round 9 the "Related on this site" row
    // renders module titles too, and a chip label can equal a module title.

    const strip = screen
      .getByRole('heading', { name: startsWith(PERSONA_JOURNEY_BOARD[personaId].trackTitle) })
      .closest('[data-closed-section]') as HTMLElement
    chips.forEach((chip, i) => {
      const link = within(strip).getByText(chip).closest('a')
      expect(link, `chip "${chip}" isn't rendered as a link`).not.toBeNull()
      expect(link).toHaveAttribute('href', `/learn/${essentials[i]}`)
    })
  })
})

/**
 * Board options — the three top use cases per role, added 2026-08-02.
 */
describe('PersonaBoardView — board options', () => {
  it.each(ALL_PERSONAS)('%s offers a chip for every one of its options', (personaId) => {
    renderBoard(<PersonaBoardView personaId={personaId} />)
    const chips = screen.getAllByRole('radio')
    expect(chips).toHaveLength(PERSONA_JOURNEY_BOARD_VARIANTS[personaId].length)
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    for (const v of PERSONA_JOURNEY_BOARD_VARIANTS[personaId]) {
      expect(screen.getByText(v.chipLabel)).toBeInTheDocument()
    }
  })

  it.each(ALL_PERSONAS)('%s opens on its order-1 board when no variant is given', (personaId) => {
    renderBoard(<PersonaBoardView personaId={personaId} />)
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    const first = PERSONA_JOURNEY_BOARD_VARIANTS[personaId][0]
    expect(screen.getByText(first.board.headline)).toBeInTheDocument()
    expect(screen.getByTestId(`board-variant-chip-${first.id}`)).toHaveAttribute(
      'aria-checked',
      'true'
    )
  })

  it.each(ALL_PERSONAS)('%s renders the requested variant, not the default', (personaId) => {
    // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
    const variants = PERSONA_JOURNEY_BOARD_VARIANTS[personaId]
    // The LAST option, not a fixed index. At three variants `variants[2]` was
    // the last one; at six it is the middle, so a hardcoded index would have
    // quietly stopped covering the tail of the chip row.
    const last = variants[variants.length - 1]
    renderBoard(<PersonaBoardView personaId={personaId} variantId={last.id} />)
    expect(screen.getByText(last.board.headline)).toBeInTheDocument()
    expect(screen.queryByText(variants[0].board.headline)).toBeNull()
  })

  it('exactly one option is selected at a time', () => {
    renderBoard(<PersonaBoardView personaId="developer" variantId="sizing" />)
    const checked = screen
      .getAllByRole('radio')
      .filter((c) => c.getAttribute('aria-checked') === 'true')
    expect(checked).toHaveLength(1)
  })

  /**
   * The id can arrive from a persisted store or a hand-typed `?variant=`, so
   * a stale or invented value must degrade to the role's own board rather
   * than crash the home page.
   */
  it('falls back to the order-1 board for an unknown variant id', () => {
    renderBoard(<PersonaBoardView personaId="ops" variantId="retired-last-year" />)
    expect(
      screen.getByText(PERSONA_JOURNEY_BOARD_VARIANTS.ops[0].board.headline)
    ).toBeInTheDocument()
  })

  it('reports the picked option to its caller', async () => {
    const picked: string[] = []
    renderBoard(
      <PersonaBoardView personaId="architect" onSelectVariant={(id) => picked.push(id)} />
    )
    screen.getByTestId('board-variant-chip-keystores').click()
    expect(picked).toEqual(['keystores'])
  })

  /**
   * REGRESSION (2026-08-02). LandingView passed the researcher's live
   * field-watch card whenever the persona was researcher, so it replaced the
   * side card on ALL THREE researcher boards — silently discarding the two
   * that carry their own authored side cards (the reproducibility surface and
   * the CRQC consensus). Caught by rendering the boards, not by any test.
   */
  it('the researcher field-watch variant is one of the three real researcher variants', () => {
    const ids = PERSONA_JOURNEY_BOARD_VARIANTS.researcher.map((v) => v.id)
    expect(ids).toContain(RESEARCHER_FIELD_WATCH_VARIANT_ID)
  })

  it('the other two researcher boards carry their own side-card rows', () => {
    for (const v of PERSONA_JOURNEY_BOARD_VARIANTS.researcher) {
      if (v.id === RESEARCHER_FIELD_WATCH_VARIANT_ID) continue
      expect(v.board.sideCard.rows.length).toBeGreaterThan(0)
    }
  })
})

describe('resolveRoleBoardVariant — one fallback rule, shared by both callers', () => {
  it('returns the requested variant when it exists', () => {
    expect(resolveRoleBoardVariant('curious', 'mylife').id).toBe('mylife')
  })

  it('returns the order-1 variant for undefined or unknown ids', () => {
    expect(resolveRoleBoardVariant('curious', undefined).order).toBe(1)
    expect(resolveRoleBoardVariant('curious', 'nope').order).toBe(1)
  })

  it("every role's variants are ordered with no gaps or repeats", () => {
    for (const personaId of ALL_PERSONAS) {
      // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
      const variants = PERSONA_JOURNEY_BOARD_VARIANTS[personaId]
      expect(variants.map((v) => v.order)).toEqual(
        Array.from({ length: variants.length }, (_, i) => i + 1)
      )
    }
  })

  it('does not include the removed certification-engineer contribution board', () => {
    expect(PERSONA_JOURNEY_BOARD_VARIANTS['cert-engineer'].map((v) => v.id)).toEqual([
      'testing',
      'entropy',
      'module',
      'stages',
      'hardware',
    ])
  })

  it('PERSONA_JOURNEY_BOARD stays the order-1 board of each role', () => {
    for (const personaId of ALL_PERSONAS) {
      // eslint-disable-next-line security/detect-object-injection -- personaId is drawn from ALL_PERSONAS itself
      expect(PERSONA_JOURNEY_BOARD[personaId]).toBe(
        PERSONA_JOURNEY_BOARD_VARIANTS[personaId][0].board
      )
    }
  })
})

describe('PersonaBoardView — executive decision mode (on by default)', () => {
  const EXEC_VARIANTS = PERSONA_JOURNEY_BOARD_VARIANTS.executive

  it('has a decision step for every executive board, and only those', () => {
    expect(Object.keys(EXECUTIVE_DECISION_STEPS).sort()).toEqual(
      EXEC_VARIANTS.map((v) => v.id).sort()
    )
  })

  it.each(EXEC_VARIANTS.map((v) => v.id))(
    '%s: shows the hero, the next step and one "after that" link',
    (variantId) => {
      renderBoard(<PersonaBoardView personaId="executive" variantId={variantId} />)
      // eslint-disable-next-line security/detect-object-injection -- variantId comes from the real variant list
      const step = EXECUTIVE_DECISION_STEPS[variantId]
      const board = resolveRoleBoardVariant('executive', variantId).board
      expect(screen.getByText(board.headline)).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Your next step' })).toBeInTheDocument()
      expect(screen.getByTestId('exec-next-step-link')).toHaveAccessibleName(step.nextLabel)
      expect(screen.getByTestId('exec-after-that-link')).toHaveAttribute('href', step.afterHref)
      expect(screen.getByTestId('exec-after-that-link')).toHaveTextContent(step.afterLabel)
    }
  )

  it('the next step navigates to its configured href', async () => {
    const { default: userEvent } = await import('@testing-library/user-event')
    const { useLocation } = await import('react-router')
    const user = userEvent.setup()
    const seen: string[] = []
    function LocationProbe() {
      const loc = useLocation()
      seen.push(loc.pathname + loc.search)
      return null
    }
    render(
      <MemoryRouter initialEntries={['/']}>
        <PersonaBoardView personaId="executive" variantId="risk" />
        <LocationProbe />
      </MemoryRouter>
    )
    await user.click(screen.getByTestId('exec-next-step-link'))
    expect(seen.at(-1)).toBe(EXECUTIVE_DECISION_STEPS.risk.nextHref)
  })

  it('the track strip shows only the essentials, plus the full path as a text link', () => {
    renderBoard(<PersonaBoardView personaId="executive" />)
    const track = screen.getByTestId('exec-essentials-track')
    const essentials = PERSONAS.executive.essentials
    const links = within(track).getAllByRole('link')
    // Five essentials, then the full-path link.
    expect(links).toHaveLength(essentials.length + 1)
    essentials.forEach((id, i) => expect(links.at(i)).toHaveAttribute('href', `/learn/${id}`))
    const fullCount = PERSONAS.executive.recommendedPath.filter((id) => id !== 'quiz').length
    expect(screen.getByTestId('exec-full-path-link')).toHaveTextContent(
      `Full path, optional — ${fullCount} modules`
    )
    // The "2 hours 10, not 16½" contrast is gone from the strip.
    expect(within(track).queryByText(PERSONA_JOURNEY_BOARD.executive.trackTitle)).toBeNull()
    expect(within(track).queryByTestId('capstone-chip')).toBeNull()
  })

  it('keeps the rest of the board in closed sections, opened on request', () => {
    render(
      <MemoryRouter>
        <PersonaBoardView personaId="executive" />
      </MemoryRouter>
    )
    const board = PERSONA_JOURNEY_BOARD.executive
    const section = document.querySelector('[data-closed-section="walk-out"]')!
    expect(section).toHaveAttribute('data-open', 'false')
    expect(screen.queryByTestId('grid-card-0')).toBeNull()
    expect(screen.queryByTestId('default-side-card')).toBeNull()
    expect(screen.queryByRole('list', { name: 'Proof points' })).toBeNull()
    expect(screen.queryByText(board.ctaPrimary)).toBeNull()
    expect(screen.queryByTestId('role-tools-row')).toBeNull()

    openClosedSections()
    expect(screen.getByTestId('grid-card-0')).toBeInTheDocument()
    expect(screen.getByTestId('default-side-card')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Proof points' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Related on this site' })).toBeInTheDocument()
    expect(screen.getByTestId('role-tools-row')).toBeInTheDocument()
    expect(screen.getByText(board.ctaPrimary)).toBeInTheDocument()
  })

  it('switching the flag off restores the full board', () => {
    localStorage.setItem(DECISION_MODE_FLAG, '0')
    renderBoard(<PersonaBoardView personaId="executive" />)
    expect(screen.queryByTestId('exec-decision-mode')).toBeNull()
    expect(screen.queryByTestId('exec-next-step')).toBeNull()
    expect(screen.getByTestId('grid-card-0')).toBeInTheDocument()
    expect(screen.getByTestId('default-side-card')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: startsWith(PERSONA_JOURNEY_BOARD.executive.trackTitle) })
    ).toBeInTheDocument()
  })

  it.each(ALL_PERSONAS.filter((id) => id !== 'executive'))(
    '%s is unaffected: full board, no decision mode',
    (personaId) => {
      renderBoard(<PersonaBoardView personaId={personaId} />)
      expect(screen.queryByTestId('exec-decision-mode')).toBeNull()
      expect(screen.getByTestId('grid-card-0')).toBeInTheDocument()
    }
  )
})
