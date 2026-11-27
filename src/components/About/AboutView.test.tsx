import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AboutView } from './AboutView'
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

  // Mobile UX layer (Phase 7). AboutView is never sim-embedded (no widget
  // under shared/widgets imports it), so unlike Threats/Library this needs
  // no simEmbed comparison — just confirm the branch fires.
  describe('mobile shell guard', () => {
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('renders the mobile screen when isMobileShell is true', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      render(
        <MemoryRouter>
          <AboutView />
        </MemoryRouter>
      )
      expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument()
      expect(screen.queryByText('Transparency & Disclaimer')).not.toBeInTheDocument()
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
    expect(screen.getByText('learning modules')).toBeInTheDocument()
    expect(screen.getByText('business planning tools')).toBeInTheDocument()
  })
})
