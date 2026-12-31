// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { PlaygroundWorkshop, playgroundCountsLine } from './PlaygroundWorkshop'
import { WORKSHOP_TOOLS } from './workshopRegistry'
import { isEnvironmentTool } from './cryptoLabTaxonomy'
import {
  FEATURE_PLAYGROUNDS,
  INDEX_CATEGORIES,
  SIDEBAR_CATEGORIES,
  featurePlaygroundsFor,
  indexCategoryName,
} from './cryptoLabMeta'
import { playgroundIndexCounts } from './indexCounts'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { useSandboxStore } from '@/store/useSandboxStore'
import { playgroundToolsForRole, toolsForRole } from '@/data/roleTools'
import { playgroundJourneyFor } from '@/data/playgroundRoleJourneys'

// Tools shown in the grid exclude the marquee "environment" cards.
const GRID_COUNT = WORKSHOP_TOOLS.filter((t) => !isEnvironmentTool(t.id)).length

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function LocationProbe() {
  const loc = useLocation()
  return <div data-testid="location">{loc.pathname + loc.search}</div>
}

const renderWorkbench = (path = '/playground') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <PlaygroundWorkshop />
      <LocationProbe />
    </MemoryRouter>
  )

/**
 * The run-context filter defaults to 'browser' (WS6a-bis) so a visitor's first
 * view holds only tools they can actually execute. Docker sandbox scenarios are
 * one click away behind the "Show them" affordance — click it, the way a user
 * would, before asserting anything about sandbox cards.
 */
const revealSandboxScenarios = () => {
  openNoticeMore()
  fireEvent.click(screen.getByRole('button', { name: /^Show (them|it)$/i }))
}

/** The notice band folds its notes (hidden scenarios, runtime hints) behind More. */
const openNoticeMore = () => {
  const more = screen.queryByRole('button', { name: /^More/ })
  if (more && more.getAttribute('aria-expanded') === 'false') fireEvent.click(more)
}

/** A named closed section mounts its content when its row opens. */
const openSection = (title: RegExp | string) => {
  const row = screen.getByRole('button', { name: title })
  if (row.getAttribute('aria-expanded') !== 'true') fireEvent.click(row)
}

beforeEach(() => {
  usePersonaStore.setState({ selectedPersona: null })
  useBookmarkStore.setState({ myPlaygroundTools: [], showOnlyPlaygroundTools: false })
  // Keep the sandbox presentation deterministic; ordinary rendering no longer
  // probes localhost.
  useSandboxStore.setState({ status: 'offline', lastChecked: 1, error: 'stub', baseUrl: '' })
})

describe('Crypto Lab Workbench', () => {
  it('renders the Overview with the title, the count chip and four full-playground cards', () => {
    renderWorkbench()
    const docker = WORKSHOP_TOOLS.filter((t) => t.sandbox).length
    // The page header carries the count chip; the Runs group of the filter column holds the split.
    expect(screen.getByText(`${GRID_COUNT} tools`, { exact: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^In-browser/ })).toHaveTextContent(
      String(GRID_COUNT - docker)
    )
    expect(screen.getByRole('button', { name: /^Sandbox\s*\d/ })).toHaveTextContent(String(docker))
    expect(
      screen.getByRole('heading', { name: /Explore cryptographic operations and models/i })
    ).toBeInTheDocument()
    openSection(/full playgrounds and picks/)
    expect(screen.getByText('Interactive Playground')).toBeInTheDocument()
    expect(screen.getByText('PKCS#11 HSM')).toBeInTheDocument()
    expect(screen.getByText('Developer Sandbox')).toBeInTheDocument()
    // "KMIP Control Plane" is on its feature card only: the banner that repeated it is gone.
    expect(screen.getAllByText('KMIP Control Plane').length).toBe(1)
  })

  it('the featured playground cards link to the special playground routes', () => {
    renderWorkbench()
    openSection(/full playgrounds and picks/)
    const featureLink = (to: string) =>
      document.querySelector(`[data-feature-playground="${to}"] a`)
    expect(featureLink('/playground/interactive')).toHaveAttribute(
      'href',
      '/playground/interactive'
    )
    expect(featureLink('/playground/cacp')).toHaveAttribute('href', '/playground/cacp')
    expect(featureLink('/playground/docker')).toHaveAttribute('href', '/playground/docker')
  })

  it('renders a static directory link for every supported Crypto Lab route', () => {
    renderWorkbench()
    openSection(/^Browse all/)
    const directory = screen.getByRole('navigation', { name: 'All Crypto Lab pages' })
    const expected = new Set([
      ...FEATURE_PLAYGROUNDS.map(({ to }) => to),
      // The KMIP environment tool redirects to /playground/cacp (a feature
      // playground), so it is listed once, under that address.
      ...WORKSHOP_TOOLS.filter(({ id }) => !isEnvironmentTool(id)).map(
        ({ id }) => `/playground/${id}`
      ),
    ])
    const actual = new Set(
      within(directory)
        .getAllByRole('link')
        .map((link) => link.getAttribute('href'))
    )
    expect(actual).toEqual(expected)
  })

  it('states one tool count: header, search box and directory agree', () => {
    usePersonaStore.setState({ selectedPersona: 'researcher' })
    renderWorkbench()
    const fullPlaygrounds = FEATURE_PLAYGROUNDS.filter(
      (f) => !WORKSHOP_TOOLS.some((t) => !isEnvironmentTool(t.id) && f.to === `/playground/${t.id}`)
    ).length
    expect(screen.getByText(`${GRID_COUNT} tools`, { exact: true })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: /search playground/i })).toHaveAttribute(
      'placeholder',
      expect.stringContaining(`Search ${GRID_COUNT} tools`)
    )
    expect(
      screen.getByText(`Browse all ${GRID_COUNT} tools and ${fullPlaygrounds} full playgrounds`)
    ).toBeInTheDocument()
  })

  it('has no page-local persona control and defaults to the no-role Overview heading', () => {
    renderWorkbench()
    // No page-local persona control (Phase 0.2 — the top-bar switcher is the
    // only write path into the shared persona store).
    expect(screen.queryByRole('button', { name: /Viewing as/i })).toBeNull()
    expect(screen.getByText('Good places to start')).toBeInTheDocument()
  })

  it('re-titles the picks block when the global persona store already has a role', () => {
    // The page still READS the shared store — it never writes to it locally.
    // Simulate the global top-bar switcher having set a role. The developer's three picks are
    // all featured cards in the row above, so the block below them is about the other tools.
    usePersonaStore.setState({ selectedPersona: 'developer' })
    renderWorkbench()
    expect(screen.getByText('More tools tagged for Developer')).toBeInTheDocument()
    expect(screen.queryByText('Recommended for Developer')).not.toBeInTheDocument()
  })

  it('caps the picks at 3 tools (playground.md Phase 9.2) and says they are featured above', () => {
    // The developer role has well over 3 eligible non-sandbox tools in the
    // real registry, so this genuinely exercises the cap rather than
    // coincidentally landing on 3.
    usePersonaStore.setState({ selectedPersona: 'developer' })
    renderWorkbench()
    expect(screen.getByText(/· 3 featured above$/)).toBeInTheDocument()
  })

  it('explains the overview counts from the registry: all tools, tagged for the role, featured above', () => {
    usePersonaStore.setState({ selectedPersona: 'researcher' })
    renderWorkbench()
    const total = WORKSHOP_TOOLS.filter((t) => !isEnvironmentTool(t.id)).length
    const tagged = playgroundToolsForRole('researcher').length
    expect(tagged).toBe(toolsForRole('researcher').playground.length) // same count as the Home board
    expect(
      screen.getByText(`${total} tools · ${tagged} tagged for Researcher · 3 featured above`)
    ).toBeInTheDocument()
  })

  it('the count line wording follows what is shown: "to start" only when picks are listed below', () => {
    expect(playgroundCountsLine(56, 10, 'cert-engineer', 3)).toBe(
      '56 tools · 10 tagged for Certification & Validation Engineer · 3 to start'
    )
    expect(playgroundCountsLine(56, 10, 'cert-engineer', 3, true)).toBe(
      '56 tools · 10 tagged for Certification & Validation Engineer · 3 featured above'
    )
  })

  it('searches across all categories and shows a flat result list', () => {
    renderWorkbench()
    fireEvent.change(screen.getByRole('searchbox', { name: /search playground/i }), {
      target: { value: 'bitcoin' },
    })
    expect(screen.getByRole('heading', { name: /Results for/i })).toBeInTheDocument()
    expect(screen.getByText('Bitcoin Transaction')).toBeInTheDocument()
  })

  it('a tool card opens the tool: one Open link, no preview dialog', () => {
    renderWorkbench('/playground?cat=Blockchain%20%26%20Digital%20Assets')
    const card = screen.getByText('Bitcoin Transaction').closest('[data-tool-card]') as HTMLElement
    const open = within(card).getByRole('link', { name: 'Open Bitcoin Transaction' })
    expect(open).toHaveAttribute('href', '/playground/bitcoin-flow')
    expect(within(card).queryByRole('button', { name: 'Preview' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Preview' })).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  describe('card interactions', () => {
    const renderBlockchainTools = () =>
      renderWorkbench('/playground?cat=Blockchain%20%26%20Digital%20Assets')

    it('follows the Open link to the tool page and never opens a dialog', () => {
      renderBlockchainTools()
      fireEvent.click(screen.getByRole('link', { name: 'Open Bitcoin Transaction' }))
      expect(screen.getByTestId('location')).toHaveTextContent('/playground/bitcoin-flow')
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('Save is a small bookmark toggle with aria-pressed, and it does not open the tool', () => {
      renderBlockchainTools()
      const card = screen
        .getByText('Bitcoin Transaction')
        .closest('[data-tool-card]') as HTMLElement
      const save = within(card).getByRole('button', { name: 'Add to My tools' })
      expect(save).toHaveAttribute('aria-pressed', 'false')
      fireEvent.click(save)
      expect(useBookmarkStore.getState().myPlaygroundTools).toContain('bitcoin-flow')
      expect(within(card).getByRole('button', { name: 'Remove from My tools' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
      expect(screen.getByTestId('location')).not.toHaveTextContent('/playground/bitcoin-flow')
    })

    it('has one action link per card and a Save button beside it, nothing else to press', () => {
      renderBlockchainTools()
      const card = screen
        .getByText('Bitcoin Transaction')
        .closest('[data-tool-card]') as HTMLElement
      expect(within(card).getAllByRole('link')).toHaveLength(1)
      expect(within(card).getAllByRole('button')).toHaveLength(1)
    })
  })

  it('defaults to the browser catalogue and keeps the hidden container count visible', () => {
    // WS6a-bis: WORKSHOP_TOOLS carries 24 Docker scenarios, so an 'all' default
    // meant ~41% of the cards on screen could not run in the browser at all.
    renderWorkbench('/playground?cat=Protocol%20Simulations')
    expect(screen.queryByText('OpenSSL TLS 1.3 + Composite Cert')).toBeNull()
    // Breadth is never concealed: the count is on screen and one click reveals.
    openNoticeMore()
    expect(screen.getByText(/Docker scenarios? in this category/i)).toBeInTheDocument()
    revealSandboxScenarios()
    expect(screen.getByText('OpenSSL TLS 1.3 + Composite Cert')).toBeInTheDocument()
  })

  it('dims (not hides) Docker-sandbox scenarios when the runtime is offline, with a Connect hint', () => {
    // OpenSSL TLS 1.3 sandbox scenario is re-homed to Protocol Simulations.
    renderWorkbench('/playground?cat=Protocol%20Simulations')
    revealSandboxScenarios()
    // Offline (beforeEach): once revealed, the sandbox demo stays in the grid,
    // dimmed/locked (Phase 9.4) — never removed from the list entirely.
    const card = screen.getByText('OpenSSL TLS 1.3 + Composite Cert').closest('[data-tool-card]')
    expect(card).not.toBeNull()
    expect(within(card as HTMLElement).getByText('Sandbox only')).toBeInTheDocument()
    // Marked as locked by its chip and a dashed border, not by faded text.
    expect(card).toHaveAttribute('data-locked', 'true')
    expect(within(card as HTMLElement).getByText('Needs runtime')).toBeInTheDocument()

    // The category also surfaces a hint with a Connect-runtime CTA (in the notice band's More).
    openNoticeMore()
    expect(screen.getByRole('button', { name: /Connect runtime/i })).toBeInTheDocument()

    // The locked card keeps its start button, and the tool's own page is one Open link away.
    expect(
      within(card as HTMLElement).getByRole('button', { name: /Start sandbox runtime/i })
    ).toBeInTheDocument()
    expect(
      within(card as HTMLElement).getByRole('link', {
        name: 'Open OpenSSL TLS 1.3 + Composite Cert',
      })
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows Docker-sandbox scenarios with a Sandbox badge when the runtime is online', () => {
    useSandboxStore.setState({ status: 'online' })
    renderWorkbench('/playground?cat=Protocol%20Simulations')
    revealSandboxScenarios()
    const card = screen.getByText('OpenSSL TLS 1.3 + Composite Cert').closest('[data-tool-card]')
    expect(card).not.toBeNull()
    expect(within(card as HTMLElement).getByText('Sandbox only')).toBeInTheDocument()

    // Online: the card offers the tool, not a runtime prompt.
    expect(
      within(card as HTMLElement).queryByRole('button', { name: /Start sandbox runtime/i })
    ).toBeNull()
    expect(within(card as HTMLElement).getByRole('link', { name: /^Open / })).toBeInTheDocument()
  })

  it('opens the command palette with ⌘/Ctrl-K and runs a tool from it', () => {
    renderWorkbench()
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const palette = screen.getByRole('dialog', { name: /command palette/i })
    fireEvent.change(within(palette).getByRole('textbox', { name: /search the crypto lab/i }), {
      target: { value: 'bitcoin' },
    })
    fireEvent.click(within(palette).getByText('Bitcoin Transaction'))
    // Picking a tool closes the palette and opens the tool's own page.
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByTestId('location')).toHaveTextContent('/playground/bitcoin-flow')
  })

  it('navigates from an overview "I want to…" verb chip into the intent view', () => {
    renderWorkbench()
    fireEvent.click(screen.getByRole('button', { name: /Sign \/ verify/i }))
    expect(screen.getByRole('heading', { name: /tools to sign/i })).toBeInTheDocument()
  })

  it('renders the intent view for ?verb= across categories', () => {
    renderWorkbench('/playground?verb=sign')
    expect(screen.getByRole('heading', { name: /tools to sign/i })).toBeInTheDocument()
    // Bitcoin Transaction is tagged with the "sign" verb.
    expect(screen.getByText('Bitcoin Transaction')).toBeInTheDocument()
  })

  it('toggles a bookmark into the My tools view', () => {
    renderWorkbench('/playground?cat=Blockchain%20%26%20Digital%20Assets')
    const card = screen.getByText('Bitcoin Transaction').closest('[data-tool-card]') as HTMLElement
    fireEvent.click(within(card).getByRole('button', { name: /Add to My tools/i }))
    expect(useBookmarkStore.getState().myPlaygroundTools).toContain('bitcoin-flow')
  })

  it('turns the runtime off when the sidebar toggle is clicked while online', () => {
    useSandboxStore.setState({ status: 'online' })
    renderWorkbench()
    expect(screen.getByText(/Runtime active/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Sandbox runtime/i }))
    expect(useSandboxStore.getState().status).toBe('idle')
  })

  it('does not contact the local sandbox until the learner explicitly opens it', () => {
    const probe = vi.fn().mockResolvedValue('offline')
    useSandboxStore.setState({ probe, status: 'idle' })
    renderWorkbench()
    expect(probe).not.toHaveBeenCalled()
  })

  it('probes and reveals the access panel when the sidebar toggle is clicked offline', () => {
    const probe = vi.fn().mockResolvedValue('offline')
    useSandboxStore.setState({ probe, status: 'offline' })
    renderWorkbench()
    fireEvent.click(screen.getByRole('button', { name: /Sandbox runtime/i }))
    expect(probe).toHaveBeenCalled()
    // Clicking while offline always produces a visible, explanatory response.
    expect(screen.getByRole('dialog', { name: /Sandbox access/i })).toBeInTheDocument()
    expect(screen.getByText('Container access required')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Retry probe/i })).toBeInTheDocument()
  })
})

describe('WS8c — device fitness badge', () => {
  // The badge must appear only when THIS device fails what the tool declares.
  // jsdom exposes no SharedArrayBuffer and crossOriginIsolated is undefined, so
  // the four sab-declaring tools are legitimately unmet here — which makes this
  // environment a realistic stand-in for a device that cannot run them.
  it('badges a tool whose declared requirements this device does not meet', () => {
    renderWorkbench('/playground?cat=Protocol%20Simulations')
    // PQC VPN Simulator declares ['sab','threads','chromium'].
    const card = screen.getByText('PQC VPN Simulator').closest('[data-tool-card]')
    expect(card).not.toBeNull()
    expect(within(card as HTMLElement).getByText('Needs a desktop')).toBeInTheDocument()
  })

  it('names the missing capability rather than only saying no', () => {
    renderWorkbench('/playground?cat=Protocol%20Simulations')
    const card = screen.getByText('PQC VPN Simulator').closest('[data-tool-card]')
    const badge = within(card as HTMLElement).getByText('Needs a desktop')
    // the chip sits in a span that names the missing capability
    expect(badge.parentElement).toHaveAttribute(
      'aria-label',
      expect.stringContaining('SharedArrayBuffer')
    )
  })

  it('stays silent for a tool that declares no requirements', () => {
    // 26 of the 34 browser tools declare nothing — a badge on those would be
    // noise, and would also be a lie.
    renderWorkbench('/playground?cat=Entropy%20%26%20Random')
    const card = screen.getByText('Random Generation').closest('[data-tool-card]')
    expect(card).not.toBeNull()
    expect(within(card as HTMLElement).queryByText('Needs a desktop')).toBeNull()
  })

  it('does not badge container scenarios as a capability failure', () => {
    // A Docker scenario runs elsewhere; it is not failing a browser check.
    renderWorkbench('/playground?cat=Protocol%20Simulations')
    revealSandboxScenarios()
    const card = screen.getByText('OpenSSL TLS 1.3 + Composite Cert').closest('[data-tool-card]')
    expect(within(card as HTMLElement).queryByText('Needs a desktop')).toBeNull()
    expect(within(card as HTMLElement).getByText('Sandbox only')).toBeInTheDocument()
  })
})

describe('Crypto Lab Overview — role picks are not shown twice', () => {
  /** Hrefs of every link on the page outside the all-pages directory and NextAction block. */
  const hrefsOutsideDirectory = () => {
    const directory = screen.getByRole('navigation', { name: 'All Crypto Lab pages' })
    const nextAction = document.querySelector('[data-next-action]')
    return screen
      .getAllByRole('link')
      .filter((link) => !directory.contains(link) && !nextAction?.contains(link))
      .map((link) => link.getAttribute('href'))
  }

  it.each(['cert-engineer', 'developer', 'researcher', 'ops'] as const)(
    '%s: every pick in the marquee appears once, not again under Recommended',
    (role) => {
      usePersonaStore.setState({ selectedPersona: role })
      renderWorkbench()
      openSection(/full playgrounds and picks for /)
      openSection(/^(Recommended for|More tools tagged for) /)
      openSection(/^Browse all/)
      const picks = playgroundJourneyFor(role).toolIds.map((id) => `/playground/${id}`)
      expect(picks.length).toBeGreaterThan(0)
      // The marquee carries a card for each of them.
      const marquee = featurePlaygroundsFor(role).map((item) => item.to)
      for (const to of picks) expect(marquee, to).toContain(to)
      const hrefs = hrefsOutsideDirectory()
      for (const to of picks) {
        expect(hrefs.filter((h) => h === to).length, to).toBe(1)
      }
    }
  )

  it('still counts the role picks in the overview line and offers the other role tools', () => {
    usePersonaStore.setState({ selectedPersona: 'cert-engineer' })
    renderWorkbench()
    openSection(/^(Recommended for|More tools tagged for) /)
    const picks = playgroundJourneyFor('cert-engineer').toolIds.length
    expect(screen.getByText(new RegExp(`· ${picks} featured above$`))).toBeInTheDocument()
    expect(screen.getByText(/^Show the other \d+ tools tagged for /)).toBeInTheDocument()
  })

  it.each(['executive', 'grc'] as const)(
    '%s: the two picks are both featured above and no other tool is tagged, so no heading is left over nothing',
    (role) => {
      usePersonaStore.setState({ selectedPersona: role })
      renderWorkbench()
      expect(screen.queryByText(/^Recommended for /)).not.toBeInTheDocument()
      expect(screen.queryByText(/^More tools tagged for /)).not.toBeInTheDocument()
      expect(screen.queryByText(/^Show the other \d+ tools/)).not.toBeInTheDocument()
      // The count line stays, and says where the picks are.
      expect(screen.getByText(/ · 2 featured above$/)).toBeInTheDocument()
    }
  )

  it.each(['cert-engineer', 'developer', 'researcher', 'ops'] as const)(
    '%s: no "Recommended for" heading or "to start" count sits over an empty list',
    (role) => {
      usePersonaStore.setState({ selectedPersona: role })
      renderWorkbench()
      openSection(/^More tools tagged for /)
      // The picks are the featured cards above, so no list of picks follows the heading ...
      expect(screen.queryByText(/^Recommended for /)).not.toBeInTheDocument()
      expect(screen.queryByText(/ to start$/)).not.toBeInTheDocument()
      // ... the heading names the tools that do follow it: the others tagged for the role.
      expect(screen.getByText(/^More tools tagged for /)).toBeInTheDocument()
      expect(screen.getByText(/^Show the other \d+ tools tagged for /)).toBeInTheDocument()
    }
  )
})

describe('Playground index: category filter and counts from the route table', () => {
  const categoryGroup = () => screen.getByRole('group', { name: 'Filter' })

  it('shows one filter chip per category in the category row, each with its count', () => {
    renderWorkbench()
    const row = categoryGroup()
    for (const cat of SIDEBAR_CATEGORIES) {
      expect(
        within(row).getByRole('button', { name: new RegExp(escapeRegExp(indexCategoryName(cat))) }),
        cat
      ).toBeInTheDocument()
    }
  })

  it('has seven categories: the Digital Identity tool joins Blockchain & Digital Assets', () => {
    renderWorkbench()
    expect(INDEX_CATEGORIES).toHaveLength(7)
    expect(SIDEBAR_CATEGORIES).toEqual(INDEX_CATEGORIES)
    expect(SIDEBAR_CATEGORIES).not.toContain('Digital Identity')
    const joined = WORKSHOP_TOOLS.filter(
      (t) =>
        !isEnvironmentTool(t.id) &&
        (t.category === 'Blockchain & Digital Assets' || t.category === 'Digital Identity')
    ).length
    expect(joined).toBe(4)
    const chip = within(categoryGroup()).getByRole('button', {
      name: new RegExp(
        `${escapeRegExp(indexCategoryName('Blockchain & Digital Assets'))}\\s*${joined}$`
      ),
    })
    expect(chip).toBeInTheDocument()
  })

  it('opens the merged category from its chip and lists all four tools, each with its own category chip', () => {
    renderWorkbench()
    fireEvent.click(
      within(categoryGroup()).getByRole('button', {
        name: new RegExp(escapeRegExp(indexCategoryName('Blockchain & Digital Assets'))),
      })
    )
    expect(
      screen.getByRole('heading', { name: 'Digital identity and digital assets', level: 1 })
    ).toBeInTheDocument()
    expect(screen.getByText('Bitcoin Transaction')).toBeInTheDocument()
    expect(screen.getByText('EUDI Wallet Architecture')).toBeInTheDocument()
  })

  it('an older ?cat=Digital Identity link lands on the merged category', () => {
    renderWorkbench('/playground?cat=Digital%20Identity')
    expect(
      screen.getByRole('heading', { name: 'Digital identity and digital assets', level: 1 })
    ).toBeInTheDocument()
    expect(screen.getByText('EUDI Wallet Architecture')).toBeInTheDocument()
  })

  it('counts the tools, the browser tools, the sandbox scenarios and the full playgrounds from the route table', () => {
    const counts = playgroundIndexCounts()
    expect(counts.tools).toBe(GRID_COUNT)
    expect(counts.inBrowser + counts.sandbox).toBe(counts.tools)
    expect(counts.sandbox).toBe(WORKSHOP_TOOLS.filter((t) => t.sandbox).length)
    // The four pages that are not one tool of the list.
    expect(counts.fullPlaygrounds).toBe(4)
    renderWorkbench()
    expect(
      screen.getByText(`${counts.fullPlaygrounds} full playgrounds and picks`, { exact: false })
    ).toBeInTheDocument()
  })

  it('shows a sandbox scenario with its full description, not a 120-character cut', () => {
    const sandbox = WORKSHOP_TOOLS.filter((t) => t.sandbox)
    expect(sandbox.some((t) => t.description.length > 120)).toBe(true)
    for (const tool of sandbox) expect(tool.description.endsWith('...'), tool.id).toBe(false)
    renderWorkbench('/playground?cat=Protocol%20Simulations&runtime=sandbox')
    const long = sandbox.find(
      (t) => t.category === 'Protocol Simulations' && t.description.length > 120
    )!
    expect(screen.getByText(long.description)).toBeInTheDocument()
  })

  it.each(['KAT', 'ACVP', 'validation'])(
    'surfaces PKCS#11 HSM full playground when searching "%s"',
    (query) => {
      renderWorkbench(`/playground?q=${encodeURIComponent(query)}`)
      const card = document.querySelector('[data-feature-playground="/playground/hsm"]')
      expect(card).not.toBeNull()
      expect(screen.getByText('PKCS#11 HSM')).toBeInTheDocument()
      expect(screen.queryByText('0 tools')).not.toBeInTheDocument()
    }
  )

  it('aligns the Full playgrounds badge count with the rendered card count', () => {
    renderWorkbench('/playground?kind=full')
    const cards = document.querySelectorAll('[data-feature-playground]')
    expect(cards).toHaveLength(4)
    expect(screen.getByText('4 full playgrounds')).toBeInTheDocument()
  })
})
