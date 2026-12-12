import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AboutView } from './AboutView'
import { SOURCE_COUNT, LIBRARY_COUNT, ALGORITHM_COUNT, VENDOR_COUNT } from './aboutCounts'
import { usePersonaStore } from '@/store/usePersonaStore'
import '@testing-library/jest-dom'

// Mock dependencies
vi.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({
    theme: 'dark',
    setTheme: vi.fn(),
  }),
}))

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

// Keep DataFoundationSection's async algorithm loader deterministic without
// post-render act(...) warnings in synchronous tests.
vi.mock('@/data/pqcAlgorithmsData', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/pqcAlgorithmsData')>()
  return {
    ...actual,
    loadPQCAlgorithmsData: () => new Promise(() => {}),
  }
})

// Mock Framer Motion
vi.mock('framer-motion', () => ({
  motion: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    a: ({ children, ...props }: any) => <a {...props}>{children}</a>,
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  AnimatePresence: ({ children }: any) => <>{children}</>,
}))

// Mock window.location.href for mailto links
const mockAssign = vi.fn()
Object.defineProperty(window, 'location', {
  value: {
    ...window.location,
    href: '',
    assign: mockAssign,
  },
  writable: true,
})

describe('AboutView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.location.href = ''
  })

  it('renders the main sections', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    // There might be multiple due to mobile/desktop views
    const titles = screen.getAllByText('About PQC Today')
    expect(titles.length).toBeGreaterThan(0)
    expect(titles[0]).toBeInTheDocument()

    expect(screen.getAllByText('Community').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Platform Data').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Software Bill of Materials (SBOM)').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Open Source License').length).toBeGreaterThan(0)
  })

  it('renders the SBOM list correctly', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    // SBOM is collapsed by default — expand it first
    // (the contents rail lists the same name as a link, so ask for the section's button)
    const sbomHeader = screen.getByRole('button', { name: /Software Bill of Materials \(SBOM\)/ })
    fireEvent.click(sbomHeader)
    // Verify a few key packages from the SBOM list
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('Vite')).toBeInTheDocument()
    expect(screen.getByText('OpenSSL WASM (OpenSSL Studio)')).toBeInTheDocument()
    expect(screen.getByText('Tailwind CSS')).toBeInTheDocument()
  })

  it('renders community discussion links', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )

    expect(screen.getAllByText('Community').length).toBeGreaterThan(0)
    expect(
      screen.getAllByText('Join the conversation on GitHub Discussions').length
    ).toBeGreaterThan(0)

    // First 2 discussion categories visible by default
    expect(screen.getAllByText('Contribute').length).toBeGreaterThan(0)
    // 'Ideas' is collapsed by default — expand via "Show all" toggle
    const showAllBtn = screen.getAllByText(/Show all \d+ more/)[0]
    fireEvent.click(showAllBtn)
    expect(screen.getAllByText('Ideas').length).toBeGreaterThan(0)

    // All community links should open in a new tab
    const communityLinks = screen
      .getAllByRole('link')
      .filter((l) => l.getAttribute('href')?.includes('github.com/pqctoday'))
    expect(communityLinks.length).toBeGreaterThan(0)
    communityLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })
  })

  it('links the Data Suggestion issue template from the Community section', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: /Suggest a data change/i })
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=data_suggestion.yml'
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('renders platform data section', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )

    expect(screen.getAllByText('Platform Data').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Curated datasets powering every page').length).toBeGreaterThan(0)
    expect(screen.getByText('PQC World Sites')).toBeInTheDocument()
    expect(screen.getByText('AI Security References')).toBeInTheDocument()
    expect(screen.getByText('Quantum Computing Papers')).toBeInTheDocument()
    expect(screen.getByText('Business Planning Tools')).toBeInTheDocument()
    expect(screen.getByText(/Catalogue data last updated/)).toBeInTheDocument()
  })

  it('places ExecutiveAboutSummary before the prose sections for executives', () => {
    const prev = usePersonaStore.getState().selectedPersona
    usePersonaStore.setState({ selectedPersona: 'executive' })
    try {
      render(
        <MemoryRouter>
          <AboutView />
        </MemoryRouter>
      )
      const execHeading = screen.getByRole('heading', { name: /For risk & governance leaders/i })
      const visionSection = document.getElementById('about-vision')!
      expect(
        execHeading.compareDocumentPosition(visionSection) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    } finally {
      usePersonaStore.setState({ selectedPersona: prev })
    }
  })

  it('auto-opens Trust Engine and Enterprise sections when navigated to via hash link', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/about#about-trust-engine']}>
        <AboutView />
      </MemoryRouter>
    )
    expect(screen.getByText(/How a record actually gets updated/i)).toBeInTheDocument()
    unmount()

    render(
      <MemoryRouter initialEntries={['/about#about-enterprise']}>
        <AboutView />
      </MemoryRouter>
    )
    expect(screen.getByText(/Sandbox — Advanced Scenario Testing/i)).toBeInTheDocument()
  })

  it('links to /faq in related cards and /revisions inside Content Audit Trail', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: /Open Frequently asked questions/i })).toHaveAttribute(
      'href',
      '/faq'
    )
    fireEvent.click(screen.getByRole('button', { name: /Content Audit Trail/i }))
    expect(screen.getByRole('link', { name: /Open full revisions page/i })).toHaveAttribute(
      'href',
      '/revisions'
    )
  })

  it('verifies License section link', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    const licenseLink = screen.getByRole('link', { name: /View Full License/i })
    expect(licenseLink).toHaveAttribute(
      'href',
      'https://github.com/pqctoday-org/pqctoday-hub/blob/main/LICENSE'
    )

    const repoLink = screen.getByRole('link', { name: /View GitHub Repository/i })
    expect(repoLink).toHaveAttribute('href', 'https://github.com/pqctoday-org/pqctoday-hub')

    // Source of the running version: the exact commit when the build recorded one,
    // otherwise the repository; the version is shown with it.
    const sourceLink = screen.getByTestId('about-source-link')
    expect(sourceLink.getAttribute('href')).toMatch(
      /^https:\/\/github\.com\/pqctoday-org\/pqctoday-hub(\/tree\/[0-9a-f]{40})?$/
    )
    expect(sourceLink).toHaveTextContent(/Source code/)
    if (typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__)
      expect(sourceLink).toHaveTextContent(`v${__APP_VERSION__}`)

    expect(screen.getByRole('link', { name: /Open-source licences/i })).toHaveAttribute(
      'href',
      '/licenses/'
    )
  })

  it('scrolls a #about-<slug> link to its section once it renders', async () => {
    const scroll = vi.fn<(arg?: boolean | ScrollIntoViewOptions) => void>()
    const original = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView = scroll
    // jsdom has no layout; the hook only scrolls an element that has a box.
    const rects = vi
      .spyOn(Element.prototype, 'getClientRects')
      .mockReturnValue([{}] as unknown as DOMRectList)
    try {
      render(
        <MemoryRouter initialEntries={['/about#about-data-foundation']}>
          <AboutView />
        </MemoryRouter>
      )
      await vi.waitFor(() => expect(scroll).toHaveBeenCalled())
      expect(scroll).toHaveBeenCalledWith({ block: 'start' })
      expect(scroll.mock.contexts[0]).toHaveProperty('id', 'about-data-foundation')
    } finally {
      Element.prototype.scrollIntoView = original
      rects.mockRestore()
    }
  })

  // A phone shows this same page (no separate phone About); only the side gutter differs.
  describe('on a phone', () => {
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('shows the same page with the one H1 and every section, inside a gutter', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      const { container } = render(
        <MemoryRouter>
          <AboutView />
        </MemoryRouter>
      )
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
      expect(screen.getAllByText('Transparency & Disclaimer').length).toBeGreaterThan(0)
      expect(container.firstElementChild).toHaveClass('px-4')
    })
  })
})

describe('AboutView as a page of prose', () => {
  it('has one visible H1, a contents rail that lists every section, and four count tiles', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const rail = screen.getByRole('navigation', { name: 'Contents' })
    expect(rail.querySelectorAll('a[href^="#about-"]').length).toBeGreaterThanOrEqual(10)
    expect(document.getElementById('about-sbom')).toHaveAttribute(
      'data-workshop-target',
      'section-sbom'
    )
    expect(screen.getByText('library records')).toBeInTheDocument()
    expect(screen.getByText('vendors')).toBeInTheDocument()
  })

  it('is block 11 prose plus four tiles (sources, library records, algorithms, vendors), the numbers read from the data files, every section anchored', () => {
    render(
      <MemoryRouter>
        <AboutView />
      </MemoryRouter>
    )
    const tiles = Array.from(document.querySelectorAll('[data-stat-tile]'))
    expect(tiles).toHaveLength(4)
    const counts = [SOURCE_COUNT, LIBRARY_COUNT, ALGORITHM_COUNT, VENDOR_COUNT].map((n) =>
      n.toLocaleString('en-GB')
    )
    for (const count of counts) {
      expect(
        tiles.some((t) => t.textContent?.includes(count)),
        count
      ).toBe(true)
    }
    for (const slug of [
      'vision',
      'personalization',
      'release-notes',
      'transparency',
      'trust-engine',
      'data-foundation',
      'sbom',
      'security-audit',
      'data-privacy',
      'license',
      'rag-ai',
    ]) {
      expect(document.getElementById(`about-${slug}`), slug).not.toBeNull()
    }
  })
})
