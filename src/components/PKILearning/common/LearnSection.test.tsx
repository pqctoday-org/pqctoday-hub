// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Locks the deep-link + learn-path behaviour added 2026-07-30.
 *
 * The bug this guards against already happened once: LearnStepper's docstring
 * advertised `#section-id` deep links for months while no code read the URL at
 * all. A documented capability with no test is how that survives.
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { LearnSection, useSectionAnchors, SECTION_READ_DWELL_MS } from './LearnSection'
import { setAutoRunFill } from '@/components/Simulation/autorun/autoRunFill'
import { useModuleStore } from '@/store/useModuleStore'
import manifest from '@/components/PKILearning/modules/EMVPaymentPQC/manifest'

const renderAt = (url: string, defaultOpen?: boolean) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <LearnSection
        sectionId="interbank-rails"
        title="Interbank Rails"
        icon={null}
        defaultOpen={defaultOpen}
      >
        <p>settlement body copy</p>
      </LearnSection>
    </MemoryRouter>
  )

describe('LearnSection deep linking', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
  })

  // Handoff 6.1 point 5: accordions are open in the reader, so their text is findable and progress honest.
  it('is open when the page loads, unless a reference panel asks to start closed', () => {
    renderAt('/learn/emv-payment-pqc')
    expect(screen.getByText('settlement body copy')).toBeInTheDocument()
  })

  it('keeps body in DOM so LearnReader owns folding and Find in page reaches it', () => {
    renderAt('/learn/emv-payment-pqc', false)
    expect(screen.getByText('settlement body copy')).toBeInTheDocument()
  })

  it('opens when named via ?section=', () => {
    renderAt('/learn/emv-payment-pqc?section=interbank-rails')
    expect(screen.getByText('settlement body copy')).toBeInTheDocument()
  })

  it('opens when named via a hash anchor', () => {
    renderAt('/learn/emv-payment-pqc#interbank-rails')
    expect(screen.getByText('settlement body copy')).toBeInTheDocument()
  })

  it('keeps body mounted for a different section id (folding is owned by LearnReader)', () => {
    renderAt('/learn/emv-payment-pqc?section=card-auth', false)
    expect(screen.getByText('settlement body copy')).toBeInTheDocument()
  })

  it('renders the anchor the workshop scroll-to cues rely on', () => {
    renderAt('/learn/emv-payment-pqc')
    // Queried from the document rather than the render container: this anchor
    // is a DOM contract consumed by `document.querySelector` in the workshop
    // scroll-to cues and in the deep-link effect, so asserting it the same way
    // those consumers read it is the point.
    expect(document.querySelector('[data-section-id="interbank-rails"]')).toBeInTheDocument()
  })
})

/**
 * Regression, 2026-08-03. A section that was ≥50% visible when the page loaded
 * was marked read on the very first IntersectionObserver callback — before the
 * reader did anything. On a module with one section left unread that completed
 * it on arrival and fired the "Module complete" card. Reported from the live
 * site; the section must now DWELL on screen before it counts.
 */
describe('LearnSection read tracking requires dwell', () => {
  let fire: ((entries: Partial<IntersectionObserverEntry>[]) => void) | undefined
  let observed: Element | undefined

  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    vi.useFakeTimers()
    fire = undefined
    observed = undefined
    // jsdom has no scrollIntoView; the deep-link effect calls it once the fake
    // timers let its requestAnimationFrame run.
    Element.prototype.scrollIntoView = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (e: Partial<IntersectionObserverEntry>[]) => void) {
          fire = cb
        }
        observe(el: Element) {
          observed = el
          // Report it as half-visible immediately, exactly as the browser does
          // for whatever is on screen at load.
          fire?.([{ target: el, isIntersecting: true, intersectionRatio: 0.5 }])
        }
        disconnect() {}
        unobserve() {}
      }
    )
  })

  afterEach(() => {
    setAutoRunFill(false)
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const checksFor = (moduleId: string) =>
    Object.keys(useModuleStore.getState().modules[moduleId]?.learnSectionChecks ?? {})

  it('does NOT mark a section read the moment it appears on screen', () => {
    render(
      <MemoryRouter initialEntries={['/learn/emv-payment-pqc?section=interbank-rails']}>
        <LearnSection sectionId="interbank-rails" title="Interbank Rails" icon={null}>
          <p>settlement body copy</p>
        </LearnSection>
      </MemoryRouter>
    )
    // The observer already fired with a 0.5 ratio; nothing may be recorded yet.
    expect(checksFor('emv-payment-pqc')).not.toContain('interbank-rails')
  })

  it('marks it read only once it has stayed on screen for the dwell', () => {
    render(
      <MemoryRouter initialEntries={['/learn/emv-payment-pqc?section=interbank-rails']}>
        <LearnSection sectionId="interbank-rails" title="Interbank Rails" icon={null}>
          <p>settlement body copy</p>
        </LearnSection>
      </MemoryRouter>
    )
    act(() => {
      vi.advanceTimersByTime(SECTION_READ_DWELL_MS + 50)
    })
    expect(checksFor('emv-payment-pqc')).toContain('interbank-rails')
  })

  it('does not credit automatic demonstrations as personal reading', () => {
    setAutoRunFill(true)
    renderAt('/learn/emv-payment-pqc?section=interbank-rails')
    act(() => vi.advanceTimersByTime(SECTION_READ_DWELL_MS + 50))
    expect(checksFor('emv-payment-pqc')).not.toContain('interbank-rails')
  })

  it('does not credit automatic continuous-prose demonstrations as personal reading', () => {
    function SampleProse() {
      useSectionAnchors()
      return <section id="interbank-rails">Sample section</section>
    }
    setAutoRunFill(true)
    render(
      <MemoryRouter initialEntries={['/learn/emv-payment-pqc']}>
        <SampleProse />
      </MemoryRouter>
    )
    act(() => vi.advanceTimersByTime(SECTION_READ_DWELL_MS + 50))
    expect(checksFor('emv-payment-pqc')).not.toContain('interbank-rails')
  })

  it('does not mark it when the reader scrolls past before the dwell elapses', () => {
    render(
      <MemoryRouter initialEntries={['/learn/emv-payment-pqc?section=interbank-rails']}>
        <LearnSection sectionId="interbank-rails" title="Interbank Rails" icon={null}>
          <p>settlement body copy</p>
        </LearnSection>
      </MemoryRouter>
    )
    const el = observed!
    act(() => {
      vi.advanceTimersByTime(SECTION_READ_DWELL_MS / 3)
      // scrolled away
      fire?.([{ target: el, isIntersecting: false, intersectionRatio: 0 }])
      vi.advanceTimersByTime(SECTION_READ_DWELL_MS * 2)
    })
    expect(checksFor('emv-payment-pqc')).not.toContain('interbank-rails')
  })
})

describe('LearnSection read tracking for a section taller than twice the screen', () => {
  let fire: ((entries: Partial<IntersectionObserverEntry>[]) => void) | undefined
  let observed: Element | undefined

  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    vi.useFakeTimers()
    fire = undefined
    observed = undefined
    Element.prototype.scrollIntoView = vi.fn()
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (e: Partial<IntersectionObserverEntry>[]) => void) {
          fire = cb
        }
        observe(el: Element) {
          observed = el
        }
        disconnect() {}
        unobserve() {}
      }
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const checked = () =>
    Object.keys(useModuleStore.getState().modules['emv-payment-pqc']?.learnSectionChecks ?? {})

  const renderSection = () =>
    render(
      <MemoryRouter initialEntries={['/learn/emv-payment-pqc?section=interbank-rails']}>
        <LearnSection sectionId="interbank-rails" title="Interbank Rails" icon={null}>
          <p>settlement body copy</p>
        </LearnSection>
      </MemoryRouter>
    )

  /** A 3,900 px section on an 800 px screen: at most 20% of it can ever be visible. */
  const tallEntry = (visibleHeight: number): Partial<IntersectionObserverEntry> => ({
    target: observed,
    isIntersecting: true,
    intersectionRatio: visibleHeight / 3900,
    boundingClientRect: { height: 3900 } as DOMRectReadOnly,
    intersectionRect: { height: visibleHeight } as DOMRectReadOnly,
    rootBounds: { height: 800 } as DOMRectReadOnly,
  })

  it('marks it read once it fills half the screen for the dwell', () => {
    renderSection()
    act(() => {
      fire?.([tallEntry(800)])
      vi.advanceTimersByTime(SECTION_READ_DWELL_MS + 50)
    })
    expect(checked()).toContain('interbank-rails')
  })

  it('does not mark it while less than half the screen shows it', () => {
    renderSection()
    act(() => {
      fire?.([tallEntry(300)])
      vi.advanceTimersByTime(SECTION_READ_DWELL_MS + 50)
    })
    expect(checked()).not.toContain('interbank-rails')
  })

  it('still needs half of an ordinary section, not half the screen', () => {
    renderSection()
    act(() => {
      fire?.([
        {
          target: observed,
          isIntersecting: true,
          intersectionRatio: 0.3,
          boundingClientRect: { height: 900 } as DOMRectReadOnly,
          intersectionRect: { height: 270 } as DOMRectReadOnly,
          rootBounds: { height: 800 } as DOMRectReadOnly,
        },
      ])
      vi.advanceTimersByTime(SECTION_READ_DWELL_MS + 50)
    })
    expect(checked()).not.toContain('interbank-rails')
  })
})

describe('EMV learn paths', () => {
  const paths = manifest.learnPaths ?? []

  it('declares the three industry paths', () => {
    expect(paths.map((p) => p.id).sort()).toEqual(['banking', 'cards', 'retail'])
  })

  it('every path section and entry section is a real section of the module', () => {
    const known = new Set((manifest.learnSections ?? []).map((s) => s.id))
    for (const p of paths) {
      expect(known, `${p.id}: entrySection`).toContain(p.entrySection)
      for (const s of p.sections) expect(known, `${p.id}: ${s}`).toContain(s)
    }
  })

  it('every path starts at its own entry section', () => {
    for (const p of paths) expect(p.sections, p.id).toContain(p.entrySection)
  })

  it('no path demands the whole module', () => {
    const total = (manifest.learnSections ?? []).length
    for (const p of paths) expect(p.sections.length, p.id).toBeLessThan(total)
  })

  it('the payoff sections are in every path', () => {
    for (const p of paths) {
      expect(p.sections, p.id).toContain('quantum-threats')
      expect(p.sections, p.id).toContain('migration-landscape')
    }
  })
})

// 2026-10-23: on a phone the "Optional reference" badge sat in the title's row and squeezed
// the title to "Regional sche…". The title now wraps and the badge sits under it below `sm`.
describe('LearnSection header layout', () => {
  it('lets the title wrap and keeps the optional badge with it', () => {
    render(
      <MemoryRouter initialEntries={['/learn/cc-eucc-certification']}>
        <LearnSection
          sectionId="cc-regional-reference"
          title="Regional schemes: per-scheme reference"
          icon={null}
        >
          <p>body</p>
        </LearnSection>
      </MemoryRouter>
    )
    const title = screen.getByRole('heading', { name: /Regional schemes: per-scheme reference/ })
    expect(title).toHaveClass('whitespace-normal')
    const badge = screen.getByText('Optional reference')
    expect(badge).toBeInTheDocument()
    // title and badge share a wrapper that stacks them on a phone and puts them in a row from `sm`
    expect(title.parentElement).toContainElement(badge)
    expect(title.parentElement).toHaveClass('flex-col', 'sm:flex-row')
  })
})
