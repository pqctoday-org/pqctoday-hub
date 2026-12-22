// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, type ReactNode } from 'react'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { MainLayout, findLongestMatchingNavPath } from './MainLayout'
import { getRailSections } from './railNav'
import { usePersonaStore } from '../../store/usePersonaStore'
import { PERSONA_IDS } from '../../data/learningPersonas'
import { usePageActionsStore } from '../../store/usePageActionsStore'
import { useDisclaimerStore } from '../../store/useDisclaimerStore'
import { useRightPanelStore } from '../../store/useRightPanelStore'
import { useDrawerPageStore } from '../../store/useDrawerPageStore'
import { useShellChromeStore } from '../../store/useShellChromeStore'
import { ROUTE_VIEW_TYPE } from '../../data/routePageMeta'
import '@testing-library/jest-dom'

// Mock the build timestamp
vi.mock('../../vite-env.d.ts', () => ({
  __BUILD_TIMESTAMP__: 'Dec 6, 2024, 5:00 PM CST',
}))

// Simple test components for routes
const TestTimeline = () => <div>Timeline Page</div>
const TestAbout = () => <div>About Page</div>
const TestMigrate = () => <div>Migrate Page</div>
const TestSimulation = () => <div>Simulation Page</div>
const TestOpenssl = () => <div>OpenSSL Page</div>
const TestBusinessTools = () => <div>Business Tools Page</div>
const TestExplore = () => <div>Explore Page</div>
const TestCompliance = () => <div>Compliance Page</div>

const TestReport = () => <div>Report Page</div>

function renderLayout(initialEntry = '/', reportElement: ReactNode = <TestReport />) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<TestTimeline />} />
          <Route path="/about" element={<TestAbout />} />
          <Route path="/migrate" element={<TestMigrate />} />
          <Route path="/simulation" element={<TestSimulation />} />
          <Route path="/openssl" element={<TestOpenssl />} />
          <Route path="/business/tools" element={<TestBusinessTools />} />
          <Route path="/business/tools/:toolId" element={<TestBusinessTools />} />
          <Route path="/timeline" element={<div>Real Timeline Page</div>} />
          <Route path="/explore" element={<TestExplore />} />
          <Route path="/compliance" element={<TestCompliance />} />
          <Route path="/navigate" element={<div>Navigate Canvas</div>} />
          <Route path="/terms" element={<div>Terms</div>} />
          <Route path="/report" element={reportElement} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

/** Accessible-name matcher per FOR YOU sub-group toggle — a fixed literal
 * regex per group (not built from a dynamic string) so this stays a plain,
 * lint-clean matcher rather than a non-literal RegExp construction. */
const FOR_YOU_GROUP_TOGGLE_NAME: Record<'Workflow' | 'Practice' | 'Reference', RegExp> = {
  Workflow: /(show|hide) workflow/i,
  Practice: /(show|hide) practice/i,
  Reference: /(show|hide) reference/i,
}

/** Clicks a FOR YOU sub-group's collapsible toggle — Workflow/Practice/
 * Reference (2026-08-01 rail declutter follow-up). The desktop rail's old
 * single MORE toggle was removed entirely; each sub-group now has its own
 * disclosure button instead. All three groups start expanded as of
 * 2026-08-02. Scoped to the rail landmark. */
function toggleForYouGroup(rail: HTMLElement, groupLabel: 'Workflow' | 'Practice' | 'Reference') {
  fireEvent.click(
    // eslint-disable-next-line security/detect-object-injection -- groupLabel is drawn from the typed literal union above, not user input
    within(rail).getByRole('button', { name: FOR_YOU_GROUP_TOGGLE_NAME[groupLabel] })
  )
}

/** The desktop rail's own nav landmark — distinct from the mobile row's
 * "Main navigation" landmark, both of which are always present in jsdom
 * (which does not evaluate the `hidden lg:flex` responsive CSS). */
function getRailNav() {
  return screen.getByRole('navigation', { name: /primary navigation/i })
}

function getMobileNav() {
  return screen.getByRole('navigation', { name: /main navigation/i })
}

describe('MainLayout top bar: the Assistant drawer and Bookmarks', () => {
  beforeEach(() => useRightPanelStore.setState({ isOpen: false, activeTab: 'chat' }))
  afterEach(() => useRightPanelStore.setState({ isOpen: false, activeTab: 'chat' }))

  it('has Assistant and Bookmarks directly in the bar, FAQ and Share inside More utilities, and no Journey button', () => {
    renderLayout()
    const bar = screen.getByRole('banner')
    expect(within(bar).getByRole('button', { name: 'Assistant' })).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: 'Bookmarks' })).toBeInTheDocument()
    expect(within(bar).queryByRole('button', { name: /journey/i })).toBeNull()
    fireEvent.click(within(bar).getByRole('button', { name: 'More utilities' }))
    expect(within(bar).getByRole('button', { name: 'FAQ' })).toBeInTheDocument()
    expect(within(bar).getByRole('button', { name: /^Share /i })).toBeInTheDocument()
  })

  it('Glossary, Guide, Sources and FAQ toggle the same drawer, one view at a time', () => {
    renderLayout('/migrate')
    const bar = screen.getByRole('banner')
    const more = within(bar).getByRole('button', { name: 'More utilities' })
    const row = (name: string) => within(bar).getByRole('button', { name })
    for (const name of ['Glossary', 'Guide', 'Sources', 'FAQ'] as const) {
      fireEvent.click(more)
      expect(row(name)).toHaveAttribute('aria-pressed', 'false')
      fireEvent.click(row(name))
      expect(useRightPanelStore.getState()).toMatchObject({
        isOpen: true,
        activeTab: name.toLowerCase(),
      })
      // Choosing a row closes the menu, so the page is free to use again.
      expect(more).toHaveAttribute('aria-expanded', 'false')
      fireEvent.click(more)
      expect(row(name)).toHaveAttribute('aria-pressed', 'true')
      // Only the view that is showing is pressed.
      for (const other of ['Assistant', 'Bookmarks', 'Glossary', 'Guide', 'Sources', 'FAQ']) {
        if (other !== name) expect(row(other)).toHaveAttribute('aria-pressed', 'false')
      }
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(more).toHaveAttribute('aria-expanded', 'false')
      expect(more).toHaveFocus()
      expect(useRightPanelStore.getState().isOpen).toBe(true)
    }
    fireEvent.click(more)
    // A second press of the showing view closes the drawer.
    fireEvent.click(within(bar).getByRole('button', { name: 'FAQ' }))
    expect(useRightPanelStore.getState().isOpen).toBe(false)
  })

  it('a route with no guide or sources shows neither button and closes a drawer left on them', async () => {
    useDrawerPageStore.getState().set({
      guidePageId: null,
      sourcesViewType: null,
      sourcesDataSource: undefined,
    })
    useRightPanelStore.setState({ isOpen: true, activeTab: 'guide' })
    renderLayout('/terms')
    await waitFor(() => expect(useRightPanelStore.getState().isOpen).toBe(false), { timeout: 5000 })
    const bar = screen.getByRole('banner')
    expect(within(bar).queryByRole('button', { name: 'Sources' })).toBeNull()
  })

  it('the Assistant button toggles the drawer and shows its state', () => {
    renderLayout()
    const bar = screen.getByRole('banner')
    const assistant = within(bar).getByRole('button', { name: 'Assistant' })
    expect(assistant).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(assistant)
    expect(useRightPanelStore.getState()).toMatchObject({ isOpen: true, activeTab: 'chat' })
    expect(assistant).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(assistant)
    expect(useRightPanelStore.getState().isOpen).toBe(false)
  })

  it('the Bookmarks button opens Bookmarks in the same slot; the same button closes it; Assistant switches back', () => {
    renderLayout()
    const bar = screen.getByRole('banner')
    const bookmarks = within(bar).getByRole('button', { name: 'Bookmarks' })
    fireEvent.click(bookmarks)
    expect(useRightPanelStore.getState()).toMatchObject({ isOpen: true, activeTab: 'bookmarks' })
    fireEvent.click(within(bar).getByRole('button', { name: 'Assistant' }))
    expect(useRightPanelStore.getState()).toMatchObject({ isOpen: true, activeTab: 'chat' })
    fireEvent.click(bookmarks)
    fireEvent.click(bookmarks)
    expect(useRightPanelStore.getState().isOpen).toBe(false)
  })

  it('leaves the legacy search box in the bar, still opening the palette', () => {
    renderLayout()
    const bar = screen.getByRole('banner')
    expect(within(bar).getByRole('button', { name: /^Search/ })).toBeInTheDocument()
  })
})

describe('MainLayout', () => {
  beforeEach(() => {
    // Reset rail chrome state before each test (expanded 220px rail is the >=1360px default).
    useShellChromeStore.setState({
      railCompact: false,
      railAutoCompact: false,
      railManualOverride: null,
    })
  })
  afterEach(() => {
    usePersonaStore.getState().setPersona(null)
    // Full reset — a couple of tests below call setRegion()/setState() directly
    // to exercise the live-vs-persona-default pill logic, which setPersona(null)
    // alone does not undo.
    usePersonaStore.setState({
      selectedRegion: 'global',
      selectedIndustries: [],
      hasSkippedPersonalization: false,
    })
  })

  describe('Structure', () => {
    it('renders the banner, rail nav, mobile nav, and main content landmarks', () => {
      renderLayout()

      expect(screen.getByRole('banner')).toBeInTheDocument()
      expect(screen.getByRole('main')).toBeInTheDocument()
      expect(getRailNav()).toBeInTheDocument()
      expect(getMobileNav()).toBeInTheDocument()
    })

    it('displays the brand wordmark and build timestamp', () => {
      renderLayout()
      expect(screen.getByText('PQC Today')).toBeInTheDocument()
      // The "Last Updated:" label prefix was dropped (2026-08-01) — the rail
      // now shows the bare build timestamp string. __BUILD_TIMESTAMP__ is a
      // vite `define`-injected global (see vite-env.d.ts), not an importable
      // module export, so mocking vite-env.d.ts above has no runtime effect —
      // match the real "Mon D, YYYY" format instead of a fixed mocked string.
      expect(screen.getByText(/\w{3} \d{1,2}, \d{4}/)).toBeInTheDocument()
    })

    it('renders the outlet content', () => {
      renderLayout()
      expect(screen.getByText('Timeline Page')).toBeInTheDocument()
    })

    it('displays footer', () => {
      renderLayout()
      // Year is computed via `new Date().getFullYear()` (Grade-A perf-infra
      // fix — was a hardcoded literal that would silently go stale every
      // January), so assert against the real current year, not a pinned one.
      const year = new Date().getFullYear()
      expect(screen.getByText(new RegExp(`© ${year} PQC Today`))).toBeInTheDocument()
    })

    it('desktop first run on the home page: the first-visit notice is a strip in flow above the page, not a fixed card over it', () => {
      useDisclaimerStore.getState().resetForTesting()
      usePersonaStore.setState({ selectedPersona: null, hasSkippedPersonalization: false })
      renderLayout('/')
      const notice = screen.getByRole('alert', { name: 'Welcome to PQC Today' })
      expect(notice.className).not.toMatch(/\bfixed\b/)
      expect(
        screen.getByText('Timeline Page').compareDocumentPosition(notice) &
          Node.DOCUMENT_POSITION_PRECEDING
      ).toBeTruthy()
      // One copy only: the fixed card is not rendered as well.
      expect(screen.getAllByRole('alert', { name: 'Welcome to PQC Today' })).toHaveLength(1)
      expect(screen.getByRole('button', { name: 'I Understand' })).toBeInTheDocument()
    })

    it('desktop on any page other than the home page: the first-visit notice is the same strip in flow above the page, not a fixed card over it', () => {
      useDisclaimerStore.getState().resetForTesting()
      usePersonaStore.setState({ selectedPersona: null, hasSkippedPersonalization: false })
      const { unmount } = renderLayout('/about')
      const notice = screen.getByRole('alert', { name: 'Welcome to PQC Today' })
      expect(notice.className).not.toMatch(/\bfixed\b/)
      expect(
        screen.getByText('About Page').compareDocumentPosition(notice) &
          Node.DOCUMENT_POSITION_PRECEDING
      ).toBeTruthy()
      expect(screen.getAllByRole('alert', { name: 'Welcome to PQC Today' })).toHaveLength(1)
      unmount()
      // With a role chosen, on another page: still the strip.
      usePersonaStore.getState().setPersona('executive')
      renderLayout('/migrate')
      const chosen = screen.getByRole('alert', { name: 'Welcome to PQC Today' })
      expect(chosen.className).not.toMatch(/\bfixed\b/)
      expect(
        screen.getByText('Migrate Page').compareDocumentPosition(chosen) &
          Node.DOCUMENT_POSITION_PRECEDING
      ).toBeTruthy()
      expect(screen.getByRole('button', { name: 'I Understand' })).toBeInTheDocument()
    })

    it('the full-screen Navigate canvas gets the strip above it in a column, not a fixed card over it', () => {
      useDisclaimerStore.getState().resetForTesting()
      usePersonaStore.getState().setPersona('executive')
      renderLayout('/navigate')
      const notice = screen.getByRole('alert', { name: 'Welcome to PQC Today' })
      expect(notice.className).not.toMatch(/\bfixed\b/)
      const canvas = screen.getByText('Navigate Canvas')
      expect(canvas.compareDocumentPosition(notice) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy()
      // The strip and the canvas share one column, and the canvas takes the rest of the height.
      const column = screen.getByRole('main')
      expect(column).toHaveClass('flex', 'flex-col', 'h-full')
      expect(column).toContainElement(notice)
      expect(canvas.parentElement).toHaveClass('flex-1', 'min-h-0')
      expect(screen.getAllByRole('alert', { name: 'Welcome to PQC Today' })).toHaveLength(1)
    })

    it('"I Understand" on a page other than home removes the strip and keeps it removed on the next page', () => {
      useDisclaimerStore.getState().resetForTesting()
      usePersonaStore.getState().setPersona('executive')
      const { unmount } = renderLayout('/about')
      fireEvent.click(screen.getByRole('button', { name: 'I Understand' }))
      expect(screen.queryByRole('alert', { name: 'Welcome to PQC Today' })).not.toBeInTheDocument()
      unmount()
      renderLayout('/migrate')
      expect(screen.queryByRole('alert', { name: 'Welcome to PQC Today' })).not.toBeInTheDocument()
    })

    it('desktop home page once a role is chosen: the first-visit notice stays a strip in flow above the board, not a fixed card over it', () => {
      useDisclaimerStore.getState().resetForTesting()
      usePersonaStore.getState().setPersona('executive')
      renderLayout('/')
      const notice = screen.getByRole('alert', { name: 'Welcome to PQC Today' })
      expect(notice.className).not.toMatch(/\bfixed\b/)
      expect(
        screen.getByText('Timeline Page').compareDocumentPosition(notice) &
          Node.DOCUMENT_POSITION_PRECEDING
      ).toBeTruthy()
      expect(screen.getAllByRole('alert', { name: 'Welcome to PQC Today' })).toHaveLength(1)
    })

    it('links the source code from the footer (exact commit, else the repository)', () => {
      renderLayout()
      const link = screen.getByTestId('footer-source-link')
      expect(link).toHaveTextContent('Source code')
      expect(link.getAttribute('href')).toMatch(
        /^https:\/\/github\.com\/pqctoday-org\/pqctoday-hub(\/tree\/[0-9a-f]{40})?$/
      )
    })
  })

  describe('Rail — no persona selected (null)', () => {
    it('shows no "For You" label, expands Workflow/Practice/Reference groups directly (no "Everything, unfiltered" or "More" dump), and keeps every route reachable', () => {
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).queryByText('For You')).not.toBeInTheDocument()
      expect(within(rail).queryByText('Everything, unfiltered')).not.toBeInTheDocument()
      expect(within(rail).queryByText('More')).not.toBeInTheDocument()
      expect(within(rail).getByText('Workflow')).toBeInTheDocument()
      expect(within(rail).getByText('Practice')).toBeInTheDocument()
      expect(within(rail).getByText('Reference')).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /learn view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /timeline view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /threats view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /migrate view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /compliance view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /assess view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /report view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /command center view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /business tools view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /simulation view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /playground view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /explore view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /algorithms view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /library view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /community view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /patents view/i })).toBeInTheDocument()
      expect(within(rail).queryByRole('link', { name: /revisions view/i })).not.toBeInTheDocument()
    })

    it('always-visible pages (Home/Learn/Timeline/Threats/About) render outside FOR YOU/MORE', () => {
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).getByRole('link', { name: /home view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /learn view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /timeline view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /threats view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /about view/i })).toBeInTheDocument()
    })

    it('never renders /openssl as its own rail row', () => {
      renderLayout()
      const rail = getRailNav()
      expect(
        within(rail).queryByRole('link', { name: /openssl studio view/i })
      ).not.toBeInTheDocument()
    })

    it('does not show the WIP chip', () => {
      renderLayout()
      expect(screen.queryByText('WIP')).not.toBeInTheDocument()
    })

    it('does not add the architect-only CACP shortcut', () => {
      renderLayout()
      expect(screen.queryByRole('link', { name: /cacp view/i })).not.toBeInTheDocument()
    })
  })

  describe('Rail — developer persona', () => {
    beforeEach(() => {
      usePersonaStore.getState().setPersona('developer')
    })

    it('places persona nav paths under FOR YOU (Workflow); MORE is gone entirely so out-of-FOR-YOU paths have no desktop rail row at all', () => {
      renderLayout()
      const rail = getRailNav()
      // /migrate is in developer's PERSONA_NAV_PATHS, under the Workflow group.
      expect(within(rail).getByRole('link', { name: /migrate view/i })).toBeInTheDocument()
      // /leaders ("Community") is NOT in developer's PERSONA_NAV_PATHS. It used
      // to live in the collapsible MORE section; that section was removed
      // entirely (2026-08-01 follow-up: "remove more and revisions from the
      // left bar"), so Community has no desktop rail row for developer now —
      // only reachable via ⌘K search, direct URL, or the (untouched) mobile
      // "More" sheet.
      expect(
        within(rail).queryByRole('button', { name: /show more pages/i })
      ).not.toBeInTheDocument()
      expect(within(rail).queryByRole('link', { name: /community view/i })).not.toBeInTheDocument()
    })

    // 2026-08-01 final self-review correction: developer's '/simulation' row
    // used to get the dashed "marked" treatment, justified by an "exit-
    // affordance fix pending" claim that turned out to be false — the general
    // console's "Exit to hub" link (SimulationView.tsx) already shipped well
    // before this branch existed (commits 691eb55a0 / 6ee1e91f3). It now
    // renders like any other real, reachable route — see
    // personaConfig.ts's PERSONA_MARKED_NAV_PATHS doc comment.
    it('gives /simulation the plain/active treatment, NOT dashed (exit-affordance dependency already shipped)', () => {
      renderLayout('/simulation')
      const rail = getRailNav()
      const button = within(rail).getByRole('link', { name: /simulation view/i })
      expect(button.className).not.toMatch(/border-dashed/)
      expect(button.className).toMatch(/border-l-primary/)
    })

    it('does not show the WIP chip (developer has no marked rows post-correction)', () => {
      renderLayout()
      expect(screen.queryByText('WIP')).not.toBeInTheDocument()
    })
  })

  describe('Rail — executive persona', () => {
    beforeEach(() => {
      usePersonaStore.getState().setPersona('executive')
    })

    it('gives /simulation a quiet featured tooltip without a competing left bar when inactive, and the active bar when active', () => {
      const { unmount } = renderLayout('/')
      let rail = getRailNav()
      let button = within(rail).getByRole('link', { name: /simulation view/i })
      expect(button.className).toMatch(/border-l-transparent/)
      expect(button.className).not.toMatch(/border-l-accent/)
      expect(button.className).not.toMatch(/border-dashed/)
      expect(button).toHaveAttribute('title', expect.stringContaining('Executive Overview'))
      unmount()

      renderLayout('/simulation')
      rail = getRailNav()
      button = within(rail).getByRole('link', { name: /simulation view/i })
      expect(button.className).toMatch(/border-l-primary/)
      expect(button).toHaveAttribute('aria-current', 'page')
      expect(button).toHaveAttribute('title', expect.stringContaining('Executive Overview'))
    })

    it('gives /playground the dashed "marked" treatment', () => {
      renderLayout()
      const rail = getRailNav()
      const button = within(rail).getByRole('link', { name: /playground view/i })
      expect(button.className).toMatch(/border-dashed/)
    })

    it('does not add a detached WIP chip for marked rows', () => {
      renderLayout()
      expect(screen.queryByText('WIP')).not.toBeInTheDocument()
    })
  })

  describe('Rail — architect persona', () => {
    beforeEach(() => {
      usePersonaStore.getState().setPersona('architect')
    })

    it('does NOT add a direct CACP shortcut row (removed 2026-08-01: "CACP is fold in playground no direct access")', () => {
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).queryByRole('link', { name: /cacp view/i })).not.toBeInTheDocument()
      expect(within(rail).queryByRole('link', { name: 'CACP' })).not.toBeInTheDocument()
      // CACP is reachable via the Playground grid's own featured card only —
      // /playground itself is still a real row for architect.
      expect(within(rail).getByRole('link', { name: /playground view/i })).toBeInTheDocument()
    })
  })

  describe('Rail — curious and researcher personas keep every route reachable', () => {
    it('curious: /business (Command Center) has no desktop rail row at all now — MORE was removed entirely, not just collapsed', () => {
      usePersonaStore.getState().setPersona('curious')
      renderLayout()
      const rail = getRailNav()
      // /business is NOT in curious's PERSONA_NAV_PATHS (railNav.ts's pure
      // getRailSections still puts it in `more` — see railNav.test.ts's
      // "curious: /business" membership check), but MainLayout no longer
      // renders `more` on the desktop rail at all (2026-08-01 follow-up), so
      // Command Center has no row here. Still reachable via ⌘K search, direct
      // URL, or the (untouched) mobile "More" sheet.
      expect(
        within(rail).queryByRole('button', { name: /show more pages/i })
      ).not.toBeInTheDocument()
      expect(
        within(rail).queryByRole('link', { name: /command center view/i })
      ).not.toBeInTheDocument()
    })

    it('researcher: gets the STANDARD grouped rail (Workflow/Practice/Reference), not the flat no-persona fallback, and every route stays reachable', () => {
      usePersonaStore.getState().setPersona('researcher')
      renderLayout()
      const rail = getRailNav()
      // 2026-08-02: researcher previously shared the no-persona flat fallback
      // ("Everything, unfiltered" + a MORE dump). It is an explicit choice, not
      // an absence of one, so it now renders the same grouped rail as every
      // other persona. PERSONA_NAV_PATHS.researcher stays null — ReportContent
      // and GuidedTour branch on that null to mean "sees everything" — so only
      // getRailSections' presentation changed.
      expect(within(rail).queryByText('Everything, unfiltered')).not.toBeInTheDocument()
      expect(within(rail).queryByText('More')).not.toBeInTheDocument()
      expect(within(rail).getByText(/workflow/i)).toBeInTheDocument()
      expect(within(rail).getByText(/reference/i)).toBeInTheDocument()
      // Learn/Timeline/Threats live inside Reference, which is COLLAPSED by
      // default for every persona (2026-08-01 "collapse reference by default").
      // Their header is present; the rows appear on expand, same as elsewhere.
      expect(within(rail).getByRole('link', { name: /migrate view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /compliance view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /assess view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /report view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /command center view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /business tools view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /simulation view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /playground view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /explore view/i })).toBeInTheDocument()
      // Reference members (Algorithms, Library, Community, Patents, plus the
      // render-added Learn/Timeline/Threats) are inside the collapsed group —
      // asserted against getRailSections directly instead, so this test checks
      // reachability rather than the default collapse state.
      const { forYou } = getRailSections('researcher')
      for (const path of ['/algorithms', '/library', '/leaders', '/patents']) {
        expect(forYou).toContain(path)
      }
      // /revisions stays excluded — same deliberate 2026-08-01 decision as the
      // no-persona case above, unrelated to this reachability fix.
      expect(within(rail).queryByRole('link', { name: /revisions view/i })).not.toBeInTheDocument()
      expect(forYou).not.toContain('/revisions')
    })
  })

  // 2026-08-01 rail declutter follow-up: live-review feedback called the rail
  // "too cluttered" and asked for "collapsible [sections] and better
  // organization" — MORE now defaults collapsed, and FOR YOU is chunked into
  // fixed Workflow/Practice/Reference sub-groups (railNav.ts's
  // getForYouGroups).
  describe('Rail — MORE section removed entirely (declutter follow-up, 2026-08-01: "remove more and revisions from the left bar")', () => {
    it('renders no MORE toggle and no MORE rows for any persona, while keeping Explore in Workflow', () => {
      usePersonaStore.getState().setPersona('cert-engineer')
      renderLayout()
      const rail = getRailNav()
      expect(
        within(rail).queryByRole('button', { name: /(show|hide) more pages/i })
      ).not.toBeInTheDocument()
      // Explore stays in Workflow across all roles, while cert-engineer's
      // MORE routes (/business, /simulation) do not render desktop rail rows.
      expect(within(rail).getByRole('link', { name: /explore view/i })).toBeInTheDocument()
      expect(
        within(rail).queryByRole('link', { name: /command center view/i })
      ).not.toBeInTheDocument()
      expect(within(rail).queryByRole('link', { name: /simulation view/i })).not.toBeInTheDocument()
    })

    it('/revisions has no desktop rail row for any persona (dropped from every PERSONA_NAV_PATHS array, and MORE — which would have carried it — is gone)', () => {
      for (const persona of ['executive', 'developer', 'architect', 'ops', 'curious'] as const) {
        usePersonaStore.getState().setPersona(persona)
        const { unmount } = renderLayout()
        expect(screen.queryByRole('link', { name: /revisions view/i })).not.toBeInTheDocument()
        unmount()
      }
    })
  })

  describe('Rail — FOR YOU sub-groups are independently collapsible (declutter follow-up, 2026-08-01: "collapse is per section not just a more at the end")', () => {
    // Learn was promoted out of Reference to its own row directly under Home
    // (2026-08-02). Reference starts collapsed, so Learn used to be one expand
    // away from being visible at all — for a primary destination, not standing
    // lookup material. These three lock in the move; nothing previously
    // asserted Learn's position (the collapse tests probe Reference via
    // /library view/), so the old placement could have regressed silently.
    // World leads the rail, above Home (owner, 2026-12-11), so Learn is now the third row.
    it('World is the first rail row, then Home, then Learn', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout()
      const rail = getRailNav()
      const rows = within(rail)
        .getAllByRole('link')
        .map((b) => b.getAttribute('aria-label') ?? '')
        .filter((n) => /view$/i.test(n))
      expect(rows[0]).toMatch(/world view/i)
      expect(rows[1]).toMatch(/home view/i)
      expect(rows[2]).toMatch(/learn view/i)
    })

    it.each(['executive', 'developer', 'researcher'] as const)(
      'World appears exactly once in the rail for %s',
      (persona) => {
        usePersonaStore.getState().setPersona(persona)
        renderLayout()
        const rows = within(getRailNav())
          .getAllByRole('link')
          .map((b) => b.getAttribute('aria-label') ?? '')
          .filter((n) => /world view/i.test(n))
        expect(rows).toHaveLength(1)
      }
    )

    it('World appears exactly once in the rail with no role chosen', () => {
      renderLayout()
      const rows = within(getRailNav())
        .getAllByRole('link')
        .map((b) => b.getAttribute('aria-label') ?? '')
        .filter((n) => /world view/i.test(n))
      expect(rows).toHaveLength(1)
    })

    it('Learn stays visible while Reference is collapsed', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout()
      const rail = getRailNav()
      // Every group now starts EXPANDED (2026-08-02), so collapse Reference
      // explicitly — the property under test is that Learn survives it, which
      // is independent of what the default happens to be.
      toggleForYouGroup(rail, 'Reference')
      expect(within(rail).queryByRole('link', { name: /library view/i })).not.toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /learn view/i })).toBeInTheDocument()
    })

    it('renders exactly one Learn row once Reference is expanded', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout()
      const rail = getRailNav()
      // Reference is expanded by default as of 2026-08-02, so no toggle needed.
      // The regression this guards: leaving '/learn' in the Reference display
      // list as well as the new unconditional row would render it twice.
      expect(within(rail).getAllByRole('link', { name: /learn view/i })).toHaveLength(1)
    })

    it('Workflow, Practice AND Reference all start expanded (2026-08-02)', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).getByRole('button', { name: /hide workflow/i })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
      expect(within(rail).getByRole('button', { name: /hide practice/i })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
      // Reference collapsed by default from 2026-08-01 until 2026-08-02, when
      // it was reopened — collapsing it hid Algorithms, Library, Leaders,
      // Patents, Timeline and Threats on a fresh visit.
      expect(within(rail).getByRole('button', { name: /hide reference/i })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
      // All three groups' rows are therefore visible without any interaction.
      expect(within(rail).getByRole('link', { name: /migrate view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /simulation view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /library view/i })).toBeInTheDocument()
    })

    it('clicking the Reference toggle reveals its rows and flips aria-expanded/its label; clicking again re-collapses', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout()
      const rail = getRailNav()
      const toggle = () => within(rail).getByRole('button', { name: /(show|hide) reference/i })

      // Starts EXPANDED as of 2026-08-02, so the round-trip runs the other way.
      expect(toggle()).toHaveAttribute('aria-expanded', 'true')
      expect(within(rail).getByRole('link', { name: /library view/i })).toBeInTheDocument()

      fireEvent.click(toggle())
      expect(toggle()).toHaveAttribute('aria-expanded', 'false')
      expect(toggle()).toHaveAccessibleName(/show reference/i)
      expect(within(rail).queryByRole('link', { name: /library view/i })).not.toBeInTheDocument()

      fireEvent.click(toggle())
      expect(toggle()).toHaveAttribute('aria-expanded', 'true')
      expect(toggle()).toHaveAccessibleName(/hide reference/i)
      expect(within(rail).getByRole('link', { name: /library view/i })).toBeInTheDocument()
    })

    it('auto-expands Reference when the CURRENT route lives in it, so active-route highlighting is never hidden behind a collapsed section', () => {
      usePersonaStore.getState().setPersona('executive')
      // Reference's displayPaths include /timeline appended at render time
      // (MainLayout.tsx) even though /timeline itself isn't PERSONA_NAV_PATHS-
      // gated; Reference starts collapsed by default. /timeline is used here
      // (rather than e.g. /library) because it's one of the few routes this
      // test file's <Routes> actually registers a page for.
      renderLayout('/timeline')
      const rail = getRailNav()
      expect(within(rail).getByRole('button', { name: /hide reference/i })).toHaveAttribute(
        'aria-expanded',
        'true'
      )
      const timelineButton = within(rail).getByRole('link', { name: /timeline view/i })
      expect(timelineButton).toHaveAttribute('aria-current', 'page')
    })

    it('manually collapsing Workflow (which starts expanded) works when no active route lives in it', () => {
      usePersonaStore.getState().setPersona('executive')
      // /simulation is Practice, not Workflow — Workflow has no active route.
      renderLayout('/simulation')
      const rail = getRailNav()
      const toggle = () => within(rail).getByRole('button', { name: /(show|hide) workflow/i })
      expect(toggle()).toHaveAttribute('aria-expanded', 'true')
      fireEvent.click(toggle())
      expect(toggle()).toHaveAttribute('aria-expanded', 'false')
      expect(within(rail).queryByRole('link', { name: /migrate view/i })).not.toBeInTheDocument()
    })
  })

  describe('Rail — FOR YOU is chunked into Workflow/Practice/Reference sub-groups', () => {
    it('renders all three sub-group headers for a persona whose rows span all three (executive)', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).getByText('Workflow')).toBeInTheDocument()
      expect(within(rail).getByText('Practice')).toBeInTheDocument()
      expect(within(rail).getByText('Reference')).toBeInTheDocument()
      // Grouping is presentational only — every row is still reachable.
      // All three groups start expanded (2026-08-02), so every row is visible
      // without interaction.
      expect(within(rail).getByRole('link', { name: /migrate view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /simulation view/i })).toBeInTheDocument()
      expect(within(rail).getByRole('link', { name: /library view/i })).toBeInTheDocument()
    })

    it('renders the standard sub-group headers for researcher (2026-08-02)', () => {
      usePersonaStore.getState().setPersona('researcher')
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).getByText('Workflow')).toBeInTheDocument()
      expect(within(rail).getByText('Practice')).toBeInTheDocument()
      expect(within(rail).getByText('Reference')).toBeInTheDocument()
    })

    it('renders the standard Workflow/Practice/Reference sub-group headers even when no persona is selected (v4.0 grouped first-visit rail)', () => {
      usePersonaStore.getState().setPersona(null)
      renderLayout()
      const rail = getRailNav()
      expect(within(rail).getByText('Workflow')).toBeInTheDocument()
      expect(within(rail).getByText('Practice')).toBeInTheDocument()
      expect(within(rail).getByText('Reference')).toBeInTheDocument()
    })
  })

  describe('Top bar', () => {
    // The standalone RegionIndustryPill was merged into the persona/role
    // switcher button (2026-08-01 follow-up: "merge the persona filtering in
    // one drop down" / "become a persona dropdown") — RegionIndustryPill.tsx
    // and its test file were deleted entirely. The same live-vs-persona-
    // default region/industry fallback logic now drives the ONE button's
    // visible `roleLabel`, and clicking it opens PersonaSwitchModal, which now
    // also contains the region/industry FilterDropdown pickers.
    it('shows a region/industry summary falling back to the persona default when the store is untouched', () => {
      // Only the researcher still carries a persona-default region ('All'); every
      // other role starts with none (owner decisions, 15-16 Oct 2026).
      usePersonaStore.getState().setPersona('researcher')
      renderLayout()
      const button = screen.getByRole('button', { name: /switch role/i })
      expect(button).toHaveTextContent(/· All\b/)
    })

    it.each(['executive', 'developer', 'ops', 'curious'] as const)(
      'shows "Global" for %s, which has no persona-implied region',
      (persona) => {
        usePersonaStore.getState().setPersona(persona)
        renderLayout()
        expect(screen.getByRole('button', { name: /switch role/i })).toHaveTextContent('Global')
      }
    )

    it('shows "Global" with no persona selected and no custom region/industry set', () => {
      renderLayout()
      expect(screen.getByRole('button', { name: /switch role/i })).toHaveTextContent('Global')
    })

    it('reads a LIVE selectedRegion from the store instead of the persona default', () => {
      usePersonaStore.getState().setPersona('executive')
      usePersonaStore.getState().setRegion('apac')
      renderLayout()
      expect(screen.getByRole('button', { name: /switch role/i })).toHaveTextContent('APAC')
    })

    it('opens the persona-switch modal (which now carries the folded-in region/industry pickers) on click', () => {
      renderLayout()
      fireEvent.click(screen.getByRole('button', { name: /switch role/i }))
      const dialog = screen.getByRole('dialog', { name: /switch your role/i })
      expect(dialog).toBeInTheDocument()
      expect(within(dialog).getByText('Region')).toBeInTheDocument()
      expect(within(dialog).getByText('Industry')).toBeInTheDocument()
    })

    it('shows the role switcher with the active persona label', () => {
      usePersonaStore.getState().setPersona('developer')
      renderLayout()
      expect(screen.getByRole('button', { name: /switch role/i })).toHaveTextContent(
        'Developer / Engineer'
      )
    })

    it('falls back to "Everyone" with no persona selected', () => {
      renderLayout()
      expect(screen.getByRole('button', { name: /switch role/i })).toHaveTextContent('Everyone')
    })

    it('renders the ⌘K search chip', () => {
      renderLayout()
      expect(screen.getByRole('button', { name: /search \(⌘k\)/i })).toBeInTheDocument()
    })

    it('renders Sources inside More utilities on a route with a registered ViewType, omits it elsewhere', () => {
      renderLayout('/migrate')
      fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
      expect(screen.getByRole('button', { name: 'Sources' })).toBeInTheDocument()
      expect(useDrawerPageStore.getState().sourcesViewType).toBe(ROUTE_VIEW_TYPE['/migrate'])
    })

    // Final self-review finding (2026-08-01): ux-standard.md P10 has a MUST
    // NOT rule against rendering SourcesButton on /compliance (its own
    // provenance comes from inline TrustPathPopover, not the generic
    // authoritative-sources list) — ComplianceView's own (now-removed)
    // PageHeader call enforced this with `suppressSources`, but the global
    // top bar's ROUTE_VIEW_TYPE map (introduced by the nav rebuild, before
    // this fixup session) never modeled that suppression at all. Fixed by
    // omitting '/compliance' from ROUTE_VIEW_TYPE.
    it('omits Sources on /compliance (ux-standard.md P10 MUST NOT — provenance is inline via TrustPathPopover, not the generic Sources list)', () => {
      renderLayout('/compliance')
      fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
      expect(screen.queryByRole('button', { name: 'Sources' })).not.toBeInTheDocument()
      expect(useDrawerPageStore.getState().sourcesViewType).toBeNull()
    })

    // PageHeader-consolidation follow-up (2026-08-01): /openssl's own PageHeader
    // call (now removed) passed viewType="Library" — ROUTE_VIEW_TYPE must keep
    // covering it so the global Sources button doesn't regress on this route.
    it('renders Sources on /openssl (viewType carried over from its removed PageHeader call)', () => {
      renderLayout('/openssl')
      fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
      expect(screen.getByRole('button', { name: 'Sources' })).toBeInTheDocument()
      expect(useDrawerPageStore.getState().sourcesViewType).toBe('Library')
    })

    // Same follow-up: BusinessToolsGrid ('/business/tools') passed
    // pageId="business-center" on its own removed PageHeader call — a nested
    // route distinct from '/business' (BusinessCenterView), so it needs its
    // own ROUTE_PAGE_ID entry rather than inheriting '/business''s.
    it('renders the Guide button on /business/tools (pageId carried over from its removed PageHeader call)', () => {
      renderLayout('/business/tools')
      fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
      expect(screen.getByRole('button', { name: 'Guide' })).toBeInTheDocument()
      expect(useDrawerPageStore.getState().guidePageId).toBe('business-center')
    })

    // PageHeader-consolidation follow-up: bespoke shareTitle strings that used
    // to live on each page's own (now-removed) PageHeader call must survive on
    // the global ShareButton instead of falling back to the generic
    // "{route label} — PQC Today" title.
    it("uses the bespoke share title preserved from /timeline's removed PageHeader call", () => {
      renderLayout('/timeline')
      fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
      expect(
        screen.getByRole('button', {
          name: /share pqc migration timeline — global post-quantum cryptography roadmap/i,
        })
      ).toBeInTheDocument()
    })

    it('falls back to the generic share title on a route with no bespoke shareTitle (e.g. /migrate)', () => {
      renderLayout('/migrate')
      fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
      expect(screen.getByRole('button', { name: /share migrate — pqc today/i })).toBeInTheDocument()
    })

    // BUG FIX (Grade-A remediation Phase 2, top-bar Share correctness —
    // pqctoday-priv/grade-a-remediation/PLAN-00-TOP-CONNECTING-PLAN.md §6,
    // PLAN-02-CORE-FUNNEL.md): the top-bar ShareButton used to always share
    // `window.location.href`, which on /report is the bare `/report` path —
    // a recipient with no local assessment state lands on "No Report Yet"
    // even though the sender got a success toast. /report now registers a
    // real, self-contained token URL via `usePageActionsStore` (see
    // ReportView.tsx), and the top bar must actually use it instead of its
    // generic fallback.
    describe('top-bar Share URL uses a page-registered pageActions.url when present', () => {
      beforeEach(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: vi.fn().mockResolvedValue(undefined) },
          writable: true,
          configurable: true,
        })
      })

      afterEach(() => {
        usePageActionsStore.getState().clearPageActions()
      })

      it("copies the page-registered share URL (e.g. /report's token link), not window.location.href", async () => {
        const registeredUrl = 'https://pqctoday.example/report?share=eyJ2IjoyLCJyZXN1bHQiOnt9fQ'
        const TestReportWithShareUrl = () => {
          useEffect(() => {
            usePageActionsStore
              .getState()
              .setPageActions({ title: 'PQC Assessment Report', url: registeredUrl })
            return () => usePageActionsStore.getState().clearPageActions()
          }, [])
          return <div>Report Page</div>
        }
        renderLayout('/report', <TestReportWithShareUrl />)

        fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
        fireEvent.click(screen.getByRole('button', { name: /share pqc assessment report/i }))
        fireEvent.click(screen.getByText('Copy link'))

        await waitFor(() => {
          expect(navigator.clipboard.writeText).toHaveBeenCalledWith(registeredUrl)
        })
      })

      it('falls back to window.location.href on a route with no registered pageActions.url (e.g. /migrate)', async () => {
        renderLayout('/migrate')

        fireEvent.click(screen.getByRole('button', { name: 'More utilities' }))
        fireEvent.click(screen.getByRole('button', { name: /share migrate — pqc today/i }))
        fireEvent.click(screen.getByText('Copy link'))

        await waitFor(() => {
          expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href)
        })
        const copied = (navigator.clipboard.writeText as ReturnType<typeof vi.fn>).mock
          .calls[0][0] as string
        expect(copied).not.toContain('share=')
      })
    })
  })

  describe('Active route highlighting', () => {
    it('marks the active route with aria-current in the rail', () => {
      renderLayout('/about')
      const rail = getRailNav()
      const button = within(rail).getByRole('link', { name: /about view/i })
      expect(button).toHaveAttribute('aria-current', 'page')
    })
  })

  describe('Mobile "More" sheet', () => {
    it('opens on click and lists overflow destinations', () => {
      renderLayout()
      const mobileNav = getMobileNav()
      const moreButton = within(mobileNav).getByRole('button', { name: /more navigation options/i })
      fireEvent.click(moreButton)
      expect(screen.getByRole('dialog', { name: /more navigation/i })).toBeInTheDocument()
    })
  })

  // "Update your profile" deep link — PQC101Module's two links (repointed
  // 2026-08-01 from `?scroll=persona`) and AboutNextStepCTA's fallback both
  // land on `/?picker=open` now that PersonalizationSection (which used to
  // handle both param names itself) is retired.
  describe('"?picker=open" deep link', () => {
    it('opens the persona-switch modal when a persona is already selected', () => {
      usePersonaStore.getState().setPersona('developer')
      renderLayout('/?picker=open')
      expect(screen.getByRole('dialog', { name: /switch your role/i })).toBeInTheDocument()
    })

    it('opens the persona-switch modal for a "show me everything" visitor (no persona, but skipped)', () => {
      usePersonaStore.setState({ hasSkippedPersonalization: true })
      renderLayout('/?picker=open')
      expect(screen.getByRole('dialog', { name: /switch your role/i })).toBeInTheDocument()
    })

    it('no-ops when Role Home would already cover it (no persona, not skipped)', () => {
      renderLayout('/?picker=open')
      expect(screen.queryByRole('dialog', { name: /switch your role/i })).not.toBeInTheDocument()
    })
  })

  // A plain /algorithms opens the Transition Guide for everyone (owner decision 21), so the menu
  // link of a role that has its own tab says which one.
  describe('Algorithms menu link carries the role tab', () => {
    const algorithmsHref = (persona: 'researcher' | 'cert-engineer' | 'developer') => {
      usePersonaStore.getState().setPersona(persona)
      renderLayout()
      const rail = getRailNav()
      if (within(rail).queryByRole('link', { name: /algorithms view/i }) === null)
        toggleForYouGroup(rail, 'Reference')
      return within(rail)
        .getByRole('link', { name: /algorithms view/i })
        .getAttribute('href')
    }

    it('researcher: the detailed comparison', () => {
      expect(algorithmsHref('researcher')).toBe('/algorithms?tab=detailed-comparison')
    })

    it('cert engineer: validation', () => {
      expect(algorithmsHref('cert-engineer')).toBe('/algorithms?tab=validation')
    })

    it('every other role: the plain address, which opens the Transition Guide', () => {
      expect(algorithmsHref('developer')).toBe('/algorithms')
    })
  })

  describe('longest-prefix sidebar active match & derived group aria-label counts', () => {
    it('findLongestMatchingNavPath prefers /business/tools over /business on segment boundaries', () => {
      const candidates = ['/', '/business', '/business/tools', '/learn']
      expect(findLongestMatchingNavPath('/business/tools', candidates)).toBe('/business/tools')
      expect(findLongestMatchingNavPath('/business/tools/data-at-rest-strategy', candidates)).toBe(
        '/business/tools'
      )
      expect(findLongestMatchingNavPath('/business', candidates)).toBe('/business')
      expect(findLongestMatchingNavPath('/business/', candidates)).toBe('/business')
      expect(findLongestMatchingNavPath('/business-other', candidates)).toBeNull()
    })

    it('highlights only Business Tools (and never Command Center) on /business/tools and /business/tools/:toolId', () => {
      usePersonaStore.getState().setPersona('executive')
      const { unmount } = renderLayout('/business/tools')
      let rail = getRailNav()
      expect(within(rail).getByRole('link', { name: 'Business Tools view' })).toHaveAttribute(
        'aria-current',
        'page'
      )
      expect(within(rail).getByRole('link', { name: 'Command Center view' })).not.toHaveAttribute(
        'aria-current',
        'page'
      )
      expect(within(rail).getByRole('link', { name: 'Command Center view' })).not.toHaveClass(
        'border-l-primary'
      )
      unmount()

      renderLayout('/business/tools/data-at-rest-strategy')
      rail = getRailNav()
      expect(within(rail).getByRole('link', { name: 'Business Tools view' })).toHaveAttribute(
        'aria-current',
        'page'
      )
      expect(within(rail).getByRole('link', { name: 'Command Center view' })).not.toHaveAttribute(
        'aria-current',
        'page'
      )
    })

    it.each(['developer', 'executive', 'architect', 'ops', 'researcher'] as const)(
      'derives group toggle aria-label counts from the exact rendered links for %s',
      (persona) => {
        usePersonaStore.getState().setPersona(persona)
        renderLayout('/')
        const rail = getRailNav()
        const groupToggles = within(rail)
          .getAllByRole('button')
          .filter((btn) => /^(Hide|Show) .+ \(\d+\)$/.test(btn.getAttribute('aria-label') ?? ''))
        expect(groupToggles.length).toBeGreaterThan(0)
        for (const toggle of groupToggles) {
          const label = toggle.getAttribute('aria-label') ?? ''
          const match = /\((\d+)\)$/.exec(label)
          expect(match).not.toBeNull()
          const declaredCount = Number(match![1])
          const controlsId = toggle.getAttribute('aria-controls')
          expect(controlsId).toBeTruthy()
          const panel = document.getElementById(controlsId!)
          expect(panel).not.toBeNull()
          const renderedLinks = within(panel!).getAllByRole('link')
          expect(declaredCount, `${persona} ${label}`).toBe(renderedLinks.length)
        }
      }
    )
  })

  describe('Adaptive desktop rail: icons, >=1360px default, auto-collapse, persisted override, Explore in Workflow, and scroll indicators', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
      localStorage.removeItem('pqc-shell-chrome-v4')
      useRightPanelStore.setState({ isOpen: false, activeTab: 'chat' })
      useShellChromeStore.setState({
        railCompact: false,
        railAutoCompact: false,
        railManualOverride: null,
      })
    })

    it('defaults to expanded at >=1360px and migrates persisted v2 compact state to expanded', () => {
      const migrate = useShellChromeStore.persist.getOptions().migrate
      expect(migrate).toBeDefined()
      const migrated = migrate?.({ railCompact: true, assistantDockPreference: 'side' }, 2)
      expect(migrated).toMatchObject({
        railCompact: false,
        railManualOverride: null,
        assistantDockPreference: 'side',
      })

      renderLayout('/')
      const aside = screen.getByLabelText('Site navigation rail')
      expect(aside).not.toHaveAttribute('data-rail-compact')
      expect(
        within(aside).getByRole('button', { name: 'Collapse navigation rail' })
      ).toBeInTheDocument()
    })

    it('pairs a decorative SVG icon beside the text label on every expanded rail link', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout('/')
      const rail = getRailNav()
      const links = within(rail).getAllByRole('link')
      expect(links.length).toBeGreaterThanOrEqual(15)
      for (const link of links) {
        // eslint-disable-next-line testing-library/no-node-access -- verifying decorative aria-hidden SVG icon inside each nav link
        const icon = link.querySelector('svg[aria-hidden="true"]')
        expect(icon, `missing icon on ${link.getAttribute('aria-label')}`).not.toBeNull()
        expect((link.textContent ?? '').trim().length).toBeGreaterThan(0)
      }
    })

    it.each([...PERSONA_IDS, null])(
      'keeps Explore visible inside Workflow for role=%s',
      (persona) => {
        usePersonaStore.getState().setPersona(persona)
        renderLayout('/')
        // eslint-disable-next-line testing-library/no-node-access -- locating disclosure group region by its aria-controls target id
        const workflowPanel = document.getElementById('for-you-group-workflow')
        expect(workflowPanel).not.toBeNull()
        expect(
          within(workflowPanel!).getByRole('link', { name: /explore view/i })
        ).toBeInTheDocument()
      }
    )

    it('displays a solid active left bar only on the currently active route', () => {
      usePersonaStore.getState().setPersona('executive')
      renderLayout('/migrate')
      const rail = getRailNav()
      const links = within(rail).getAllByRole('link')
      const activeBarLinks = links.filter(
        (l) => /\bborder-l-primary\b/.test(l.className) || /\bborder-l-accent\b/.test(l.className)
      )
      expect(activeBarLinks).toHaveLength(1)
      expect(activeBarLinks[0]).toHaveAttribute('aria-label', 'Migrate view')
    })

    it('auto-collapses synchronously on <1360px desktop viewports without an expanded flash, persists manual override across reload, and restores expanded at >=1360px', async () => {
      const listeners = new Map<string, Set<(e: MediaQueryListEvent) => void>>()
      let below1360 = true
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => {
          const matches = query === '(max-width: 1359px)' ? below1360 : false
          return {
            matches,
            media: query,
            addEventListener: (_type: string, cb: (e: MediaQueryListEvent) => void) => {
              if (!listeners.has(query)) listeners.set(query, new Set())
              listeners.get(query)!.add(cb)
            },
            removeEventListener: (_type: string, cb: (e: MediaQueryListEvent) => void) => {
              listeners.get(query)?.delete(cb)
            },
          }
        })
      )

      const { unmount } = renderLayout('/')
      let aside = screen.getByLabelText('Site navigation rail')
      // Compact on initial render at <1360px even while store railAutoCompact started false.
      expect(aside).toHaveAttribute('data-rail-compact', 'true')

      // Manual user click overrides auto-compact, expands the rail, and persists to localStorage.
      fireEvent.click(within(aside).getByRole('button', { name: 'Expand navigation rail' }))
      expect(aside).not.toHaveAttribute('data-rail-compact')
      expect(localStorage.getItem('pqc-shell-chrome-v4')).toContain('"railManualOverride":false')

      // Simulate a page reload on the same <1360px screen: reset in-memory railAutoCompact to false
      // while keeping the persisted railManualOverride: false — mount sync must NOT wipe it.
      unmount()
      useShellChromeStore.setState({ railAutoCompact: false })
      renderLayout('/')
      aside = screen.getByLabelText('Site navigation rail')
      expect(aside).not.toHaveAttribute('data-rail-compact')
      expect(useShellChromeStore.getState().railManualOverride).toBe(false)

      // Clicking collapse re-compacts while still <1360px and persists true.
      fireEvent.click(within(aside).getByRole('button', { name: 'Collapse navigation rail' }))
      expect(aside).toHaveAttribute('data-rail-compact', 'true')
      expect(localStorage.getItem('pqc-shell-chrome-v4')).toContain('"railManualOverride":true')

      // Widening back to >=1360px clears auto-compact and restores expanded rail.
      below1360 = false
      for (const cb of listeners.get('(max-width: 1359px)') ?? []) {
        cb({ matches: false, media: '(max-width: 1359px)' } as MediaQueryListEvent)
      }
      await waitFor(() => {
        expect(aside).not.toHaveAttribute('data-rail-compact')
      })
    })

    it('keeps 1360px-1439px laptops (e.g. 1366x768) expanded by default when drawers are closed', () => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({
          matches: false,
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }))
      )
      renderLayout('/')
      const aside = screen.getByLabelText('Site navigation rail')
      expect(aside).not.toHaveAttribute('data-rail-compact')
    })

    it('auto-collapses when a RecordViewer (?open=) or side-docked Assistant opens, and re-expands when closed', async () => {
      const { unmount } = renderLayout('/timeline?open=event-1')
      let aside = screen.getByLabelText('Site navigation rail')
      expect(aside).toHaveAttribute('data-rail-compact', 'true')
      unmount()

      // Wide desktop (>=1440px) with no ?open= starts expanded, then collapses when side Assistant opens.
      vi.stubGlobal('innerWidth', 1600)
      renderLayout('/')
      aside = screen.getByLabelText('Site navigation rail')
      expect(aside).not.toHaveAttribute('data-rail-compact')

      const bar = screen.getByRole('banner')
      fireEvent.click(within(bar).getByRole('button', { name: 'Assistant' }))
      await waitFor(() => {
        expect(aside).toHaveAttribute('data-rail-compact', 'true')
      })

      fireEvent.click(within(bar).getByRole('button', { name: 'Assistant' }))
      await waitFor(() => {
        expect(aside).not.toHaveAttribute('data-rail-compact')
      })
    })

    it('shows top and bottom scroll indicators only when the rail overflows in that direction', () => {
      renderLayout('/')
      const rail = getRailNav()
      const topIndicator = screen.getByTestId('rail-scroll-indicator-top')
      const bottomIndicator = screen.getByTestId('rail-scroll-indicator-bottom')

      Object.defineProperty(rail, 'clientHeight', { value: 740, configurable: true })
      Object.defineProperty(rail, 'scrollHeight', { value: 720, configurable: true })
      Object.defineProperty(rail, 'scrollTop', { value: 0, configurable: true, writable: true })
      fireEvent.scroll(rail)
      expect(topIndicator).toHaveAttribute('data-visible', 'false')
      expect(bottomIndicator).toHaveAttribute('data-visible', 'false')

      // Simulate shorter viewport where rail overflows vertically.
      Object.defineProperty(rail, 'clientHeight', { value: 480, configurable: true })
      Object.defineProperty(rail, 'scrollHeight', { value: 730, configurable: true })
      rail.scrollTop = 0
      fireEvent.scroll(rail)
      expect(topIndicator).toHaveAttribute('data-visible', 'false')
      expect(bottomIndicator).toHaveAttribute('data-visible', 'true')

      // Scrolled mid-way: both top and bottom indicators visible.
      rail.scrollTop = 120
      fireEvent.scroll(rail)
      expect(topIndicator).toHaveAttribute('data-visible', 'true')
      expect(bottomIndicator).toHaveAttribute('data-visible', 'true')

      // Scrolled to bottom: top indicator visible, bottom indicator hidden.
      rail.scrollTop = 250
      fireEvent.scroll(rail)
      expect(topIndicator).toHaveAttribute('data-visible', 'true')
      expect(bottomIndicator).toHaveAttribute('data-visible', 'false')
    })
  })
})
