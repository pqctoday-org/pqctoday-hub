// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Visual tab: block 6, one figure per idea, the five explainer parts in their fixed order,
 * a part the summary lacks left out, and the picture dialog (focus trapped, Escape closes, focus
 * returns to the control that opened it).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { ModuleVisualTab } from './ModuleVisualTab'
import { curiousSummaryModuleIds, readExplainer, EXPLAINER_PARTS } from './curiousSummaryData'
import { usePersonaStore } from '@/store/usePersonaStore'
import { formatVideoTimestamp, getModuleVideo } from '@/data/moduleVideos'

/** The video a lesson lists, and the label its Video option carries. */
const videoOf = (id: string) => getModuleVideo(id)!
const videoLabel = (id: string) => `Video (${formatVideoTimestamp(videoOf(id).durationSeconds!)})`

const view = (id: string) =>
  render(
    <MemoryRouter>
      <ModuleVisualTab moduleId={id} />
    </MemoryRouter>
  )

beforeEach(() => {
  usePersonaStore.getState().setPersona(null)
  usePersonaStore.getState().setExperienceLevel(null)
})

const ORDER = [
  'In simple terms',
  'What this is about',
  'Why it matters',
  'The key takeaway',
  "What's happening",
]
const partHeadings = () =>
  screen
    .getAllByRole('heading', { level: 5 })
    .map((h) => h.textContent)
    .filter((t) => t !== 'Quick check')

describe('readExplainer', () => {
  it('splits a summary into its parts, in the fixed order, whatever order they were written in', () => {
    const e = readExplainer(
      '# T\n\nIntro line.\n\n### The Key Takeaway\n\nC\n\n### What This Is About\n\nA\n\n### What’s Happening\n\nD\n'
    )
    expect(e.intro).toBe('Intro line.')
    expect(e.parts.map((p) => p.label)).toEqual([
      'What this is about',
      'The key takeaway',
      "What's happening",
    ])
    expect(e.extras).toEqual([])
  })

  it('keeps a section that is not one of the four, so no text is lost', () => {
    const e = readExplainer('## Why it matters\n\nB\n\n## How it is tested\n\nX\n')
    expect(e.parts.map((p) => p.key)).toEqual(['why'])
    expect(e.extras.map((x) => x.heading)).toEqual(['How it is tested'])
  })

  it('ignores a heading-like line inside a code fence', () => {
    const e = readExplainer('### What this is about\n\n```\n## not a heading\n```\n')
    expect(e.parts[0].body).toContain('## not a heading')
    expect(e.extras).toEqual([])
  })
})

describe('Visual tab', () => {
  it('shows "✓ Reviewed by PQC Today" under the summary of every lesson that has one, and says nothing about a draft', () => {
    for (const id of curiousSummaryModuleIds()) {
      const { unmount } = view(id)
      const lines = screen.getAllByText(/^(✓ Reviewed|Not yet reviewed)/)
      expect(lines, id).toHaveLength(1)
      expect(lines[0].textContent, id).toBe('✓ Reviewed by PQC Today')
      unmount()
    }
  })

  it('shows no provenance line where the lesson has no Visual part', () => {
    view('no-such-lesson')
    expect(screen.queryByText(/Reviewed by PQC Today/)).toBeNull()
  })

  it('draws one figure with topic-specific explainer sections', () => {
    view('tls-basics')
    const headings = partHeadings()
    expect(headings[0]).toBe('In simple terms')
    expect(headings.length).toBeGreaterThanOrEqual(5)
    expect(screen.getAllByRole('img')).toHaveLength(1)
    expect(screen.getByRole('img')).toHaveAttribute('alt')
  })

  it('shows each part the summary has, never empty', () => {
    expect(curiousSummaryModuleIds()).toContain('cbom')
    view('cbom')
    const headings = partHeadings()
    expect(headings[0]).toBe('In simple terms')
    expect(headings.length).toBeGreaterThanOrEqual(5)
    for (const section of document.querySelectorAll('[data-explainer-part]')) {
      expect((section.textContent ?? '').replace(/\s+/g, ' ').trim().length).toBeGreaterThan(
        (section.querySelector('h5')?.textContent ?? '').length
      )
    }
  })

  it('has the four named parts in the registry order', () => {
    expect(EXPLAINER_PARTS.map((p) => p.label)).toEqual(ORDER.slice(1))
  })

  it('opens the picture dialog, traps focus, closes on Escape and returns focus to the control', async () => {
    const user = userEvent.setup()
    view('crypto-agility')
    const open = screen.getByRole('button', { name: 'Open infographic full size' })
    await user.click(open)
    const dialog = screen.getByRole('dialog', { name: 'Infographic full view' })
    expect(within(dialog).getByRole('img')).toHaveAttribute('alt')
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement))
    for (let i = 0; i < 3; i++) {
      await user.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(open).toHaveFocus())
  })

  it('opens the same dialog when the picture itself is clicked', () => {
    view('crypto-agility')
    fireEvent.click(screen.getAllByRole('img')[0])
    expect(screen.getByRole('dialog', { name: 'Infographic full view' })).toBeInTheDocument()
  })

  it('draws the extra diagram once, below the poster and the explainer', () => {
    render(
      <MemoryRouter>
        <ModuleVisualTab moduleId="crypto-agility" diagram={<p>Extra diagram</p>} />
      </MemoryRouter>
    )
    const diagram = screen.getByText('Extra diagram')
    const explainer = screen.getByTestId('visual-explainer')
    expect(explainer.compareDocumentPosition(diagram)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('says there is no visual summary for a lesson without one', () => {
    view('no-such-lesson-for-visual')
    expect(screen.getByText('No visual summary yet.')).toBeInTheDocument()
  })

  it('omits the Video option for modules that are not in MODULE_VIDEOS', () => {
    view('no-such-lesson-for-visual')
    expect(screen.queryByTestId('visual-video-option')).toBeNull()
    expect(screen.queryByRole('radio', { name: /^Video/ })).toBeNull()
  })

  it('shows a zero-cookie facade first, mounts youtube-nocookie on Play, and jumps chapters for mapped modules', async () => {
    const user = userEvent.setup()
    const onOpenWorkshop = vi.fn()
    const { youtubeId, title, chapters } = videoOf('pki-workshop')
    const third = chapters![3].startSeconds
    render(
      <MemoryRouter>
        <ModuleVisualTab moduleId="pki-workshop" onOpenWorkshop={onOpenWorkshop} />
      </MemoryRouter>
    )

    const videoRadio = screen.getByRole('radio', { name: videoLabel('pki-workshop') })
    await user.click(videoRadio)

    expect(screen.getByTestId('module-video-view')).toBeInTheDocument()
    // Zero iframe mounted before user clicks Play or a chapter
    expect(screen.queryByTestId('module-video-iframe')).toBeNull()

    await user.click(screen.getByTestId('module-video-play'))
    const iframe = screen.getByTestId('module-video-iframe')
    expect(iframe).toHaveAttribute(
      'src',
      `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&autoplay=1`
    )
    expect(iframe).toHaveAttribute('title', title)

    // Clicking chapter index 3 updates both the iframe start offset and YouTube watch URL
    await user.click(screen.getByTestId('module-video-chapter-3'))
    expect(screen.getByTestId('module-video-iframe')).toHaveAttribute(
      'src',
      `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&autoplay=1&start=${third}`
    )
    expect(
      screen.getByRole('link', {
        name: `Open ${title} on YouTube`,
      })
    ).toHaveAttribute('href', `https://youtu.be/${youtubeId}?t=${third}`)

    await user.click(screen.getByRole('button', { name: 'Try in Workshop' }))
    expect(onOpenWorkshop).toHaveBeenCalledTimes(1)

    // Switching back to Plain-Language unmounts the iframe cleanly
    await user.click(screen.getByRole('radio', { name: 'Plain-Language' }))
    expect(screen.queryByTestId('module-video-iframe')).toBeNull()
  })

  it('opens directly on the Video facade when deep-linked with ?view=video and also works outside a Router', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/learn/cbom?tab=visual&view=video']}>
        <ModuleVisualTab moduleId="cbom" />
      </MemoryRouter>
    )
    expect(screen.getByTestId('module-video-view')).toBeInTheDocument()
    expect(screen.queryByTestId('module-video-iframe')).toBeNull()
    expect(
      within(screen.getByTestId('module-video-view')).getByText(videoOf('cbom').title)
    ).toBeInTheDocument()
    unmount()

    // Parity tests sometimes render ModuleVisualTab without a Router wrapper
    render(<ModuleVisualTab moduleId="merkle-tree-certs" />)
    expect(screen.getByRole('radio', { name: videoLabel('merkle-tree-certs') })).toBeInTheDocument()
  })

  it('opens the VPN lesson video on YouTube, because its workshop needs an isolated page', async () => {
    const user = userEvent.setup()
    const navigateTo = vi.fn()
    const before = Object.getOwnPropertyDescriptor(window, 'crossOriginIsolated')
    Object.defineProperty(window, 'crossOriginIsolated', { value: true, configurable: true })
    try {
      render(
        <MemoryRouter initialEntries={['/learn/vpn-pqc?tab=visual&view=video']}>
          <ModuleVisualTab moduleId="vpn-pqc" navigateTo={navigateTo} />
        </MemoryRouter>
      )
      const watch = screen.getByTestId('module-video-watch')
      expect(watch).toHaveAttribute('href', `https://youtu.be/${videoOf('vpn-pqc').youtubeId}`)
      expect(screen.queryByTestId('module-video-play')).toBeNull()

      // A chapter moves the link to that moment; nothing is embedded and the page stays isolated.
      await user.click(screen.getByTestId('module-video-chapter-1'))
      expect(screen.getByTestId('module-video-watch')).toHaveAttribute(
        'href',
        `https://youtu.be/${videoOf('vpn-pqc').youtubeId}?t=${videoOf('vpn-pqc').chapters![1].startSeconds}`
      )
      expect(screen.queryByTestId('module-video-iframe')).toBeNull()
      expect(navigateTo).not.toHaveBeenCalled()
    } finally {
      if (before) Object.defineProperty(window, 'crossOriginIsolated', before)
      else Reflect.deleteProperty(window, 'crossOriginIsolated')
    }
  })

  it('drops cross-origin isolation once via full navigation when selecting Video inside an isolated document', async () => {
    sessionStorage.clear()
    Object.defineProperty(window, 'crossOriginIsolated', { value: true, configurable: true })
    const navigateTo = vi.fn()
    try {
      const user = userEvent.setup()
      render(
        <MemoryRouter initialEntries={['/learn/pki-workshop?tab=visual']}>
          <ModuleVisualTab moduleId="pki-workshop" navigateTo={navigateTo} />
        </MemoryRouter>
      )
      expect(navigateTo).not.toHaveBeenCalled()

      await user.click(screen.getByRole('radio', { name: videoLabel('pki-workshop') }))
      expect(navigateTo).toHaveBeenCalledTimes(1)
      expect(navigateTo).toHaveBeenCalledWith('/learn/pki-workshop?tab=visual&view=video')

      // Loop guard: if a host still serves COEP after reload, do not reload a second time
      render(
        <MemoryRouter initialEntries={['/learn/pki-workshop?tab=visual&view=video']}>
          <ModuleVisualTab moduleId="pki-workshop" navigateTo={navigateTo} />
        </MemoryRouter>
      )
      expect(navigateTo).toHaveBeenCalledTimes(1)
    } finally {
      delete (window as { crossOriginIsolated?: boolean }).crossOriginIsolated
      sessionStorage.clear()
    }
  })
})
